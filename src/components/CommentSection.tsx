import { useState, useMemo, useCallback } from 'react';
import { ThumbsUp, Flag, Pencil, Trash2, Reply, MessageSquare, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { RatingStars } from './RatingStars';
import { Avatar } from './Avatar';

export interface CommentRow {
  id: string;
  game_slug: string;
  user_id: string;
  parent_id: string | null;
  body: string;
  rating: number | null;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string; avatar_color: string } | null;
  like_count?: number;
  liked_by_me?: boolean;
}

interface Props {
  gameId: string;
  comments: CommentRow[];
  onChanged: () => void;
}

function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 2592000) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function CommentSection({ gameId, comments, onChanged }: Props) {
  const { user, profile, isModerator } = useAuth();
  const [sort, setSort] = useState<'newest' | 'popular'>('popular');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [body, setBody] = useState('');
  const [myRating, setMyRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const post = useCallback(async () => {
    if (!user || !draft.trim()) return;
    setBusy(true); setError(null);
    const { error: err } = await supabase.from('comments').insert({
      game_slug: gameId,
      body: draft.trim().slice(0, 2000),
      parent_id: replyTo,
      rating: replyTo ? null : myRating || null,
    });
    setBusy(false);
    if (err) { setError('Could not post your comment. Please try again.'); return; }
    setDraft(''); setReplyTo(null); setMyRating(0);
    onChanged();
  }, [user, draft, gameId, replyTo, myRating, onChanged]);

  const saveEdit = useCallback(async (id: string) => {
    if (!draft.trim()) return;
    setBusy(true);
    await supabase.from('comments').update({ body: draft.trim().slice(0, 2000), updated_at: new Date().toISOString() }).eq('id', id);
    setBusy(false);
    setEditing(null); setDraft('');
    onChanged();
  }, [draft, onChanged]);

  const remove = useCallback(async (id: string) => {
    await supabase.from('comments').delete().eq('id', id);
    onChanged();
  }, [onChanged]);

  const like = useCallback(async (c: CommentRow) => {
    if (!user) return;
    if (c.liked_by_me) {
      await supabase.from('comment_likes').delete().eq('comment_id', c.id).eq('user_id', user.id);
    } else {
      await supabase.from('comment_likes').insert({ comment_id: c.id });
    }
    onChanged();
  }, [user, onChanged]);

  const flag = useCallback(async (c: CommentRow) => {
    await supabase.from('comment_flags').insert({ comment_id: c.id, reason: 'user_reported' });
    alert('Thanks — our moderators will review this comment.');
  }, []);

  const hide = useCallback(async (c: CommentRow) => {
    await supabase.from('comments').update({ is_hidden: true }).eq('id', c.id);
    onChanged();
  }, [onChanged]);

  const roots = useMemo(() => {
    const visible = comments.filter((c) => !c.parent_id);
    if (sort === 'newest') visible.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    else visible.sort((a, b) => (b.like_count ?? 0) - (a.like_count ?? 0) || +new Date(b.created_at) - +new Date(a.created_at));
    return visible;
  }, [comments, sort]);

  const repliesOf = useCallback(
    (id: string) =>
      comments.filter((c) => c.parent_id === id).sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)),
    [comments],
  );

  const renderComment = (c: CommentRow, isReply = false) => {
    const mine = user?.id === c.user_id;
    const name = c.profiles?.display_name ?? 'Player';
    const color = c.profiles?.avatar_color ?? '#a855f7';
    return (
      <div key={c.id} className={isReply ? 'ml-6 border-l border-night-700 pl-4 sm:ml-10' : ''}>
        <div className="card-surface mt-3 p-4">
          <div className="flex items-start gap-3">
            <Avatar name={name} color={color} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-white">{name}</span>
                {c.rating != null && <RatingStars rating={c.rating} size={12} />}
                <span className="text-[11px] text-white/35">{timeAgo(c.created_at)}{c.updated_at !== c.created_at ? ' (edited)' : ''}</span>
              </div>
              {editing === c.id ? (
                <div className="mt-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} className="input-dark text-sm" />
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => saveEdit(c.id)} disabled={busy} className="btn-primary !px-4 !py-1.5 text-xs">Save</button>
                    <button onClick={() => { setEditing(null); setDraft(''); }} className="btn-secondary !px-4 !py-1.5 text-xs">Cancel</button>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-white/80">{c.body}</p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-white/45">
                <button
                  onClick={() => like(c)}
                  disabled={!user}
                  className={`inline-flex items-center gap-1 transition-colors hover:text-cyan-neon disabled:cursor-not-allowed ${c.liked_by_me ? 'text-cyan-neon' : ''}`}
                  title={user ? 'Like' : 'Sign in to like'}
                >
                  <ThumbsUp size={13} /> {c.like_count ?? 0}
                </button>
                {!isReply && (
                  <button onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setDraft(''); }} className="inline-flex items-center gap-1 hover:text-cyan-neon" title="Reply">
                    <Reply size={13} /> Reply
                  </button>
                )}
                {mine && (
                  <>
                    <button onClick={() => { setEditing(c.id); setDraft(c.body); }} className="inline-flex items-center gap-1 hover:text-violet-soft"><Pencil size={12} /> Edit</button>
                    <button onClick={() => { if (confirm('Delete this comment?')) remove(c.id); }} className="inline-flex items-center gap-1 hover:text-red-400"><Trash2 size={12} /> Delete</button>
                  </>
                )}
                {!mine && user && (
                  <button onClick={() => flag(c)} className="inline-flex items-center gap-1 hover:text-amber-400"><Flag size={12} /> Report</button>
                )}
                {isModerator && !mine && (
                  <button onClick={() => hide(c)} className="inline-flex items-center gap-1 text-amber-400/80 hover:text-amber-300" title="Moderator: hide comment">
                    <ShieldAlert size={12} /> Hide
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        {repliesOf(c.id).map((r) => renderComment(r, true))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-bold text-white">
          <MessageSquare size={18} className="text-cyan-neon" /> Comments & Reviews ({comments.length})
        </h3>
        <div className="flex gap-1 rounded-xl border border-night-600 p-1">
          {(['popular', 'newest'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                sort === s ? 'bg-violet text-white' : 'text-white/50 hover:text-white'
              }`}
            >
              Most {s === 'popular' ? 'Popular' : 'Newest'}
            </button>
          ))}
        </div>
      </div>

      {user ? (
        <div className="card-surface mt-5 p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white">Your rating</span>
            <RatingStars rating={myRating} size={22} interactive onChange={setMyRating} />
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder={replyTo ? 'Write a reply…' : 'Share your experience with this game…'}
            className="input-dark mt-3 text-sm"
          />
          <div className="mt-3 flex items-center justify-between">
            {replyTo && <span className="text-xs text-white/40">Replying to comment · <button onClick={() => setReplyTo(null)} className="text-cyan-neon">cancel</button></span>}
            <span className="ml-auto text-[11px] text-white/30">{draft.length}/2000</span>
          </div>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          <button onClick={post} disabled={busy || !draft.trim()} className="btn-primary mt-3 !px-6">
            {busy ? 'Posting…' : replyTo ? 'Post Reply' : 'Post Comment'}
          </button>
        </div>
      ) : (
        <div className="card-surface mt-5 flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="text-sm text-white/60">Sign in to rate this game and join the discussion.</p>
          <a href="/auth" className="btn-primary !py-2 text-xs">Sign In / Create Account</a>
        </div>
      )}

      <div className="mt-4">
        {roots.length === 0 ? (
          <p className="py-10 text-center text-sm text-white/40">No comments yet. Be the first!</p>
        ) : (
          roots.map((c) => renderComment(c))
        )}
      </div>
    </div>
  );
}
