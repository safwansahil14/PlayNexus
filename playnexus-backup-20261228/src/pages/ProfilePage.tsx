import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Pencil, Check, X, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/Avatar';
import { RatingStars } from '@/components/RatingStars';
import { getGame } from '@/data/games-index';
import type { CommentRow } from '@/components/CommentSection';

const COLORS = ['#a855f7', '#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#f87171'];

export function ProfilePage() {
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.display_name ?? '');
  const [color, setColor] = useState(profile?.avatar_color ?? '#a855f7');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setName(profile?.display_name ?? '');
    setColor(profile?.avatar_color ?? '#a855f7');
  }, [profile]);

  const loadComments = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(display_name, avatar_color), comment_likes(count)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    const rows = (data as never as Array<CommentRow & { comment_likes: { count: number }[] }>) ?? [];
    setComments(rows.map((r) => ({ ...r, like_count: r.comment_likes?.[0]?.count ?? 0 })));
  }, [user]);

  useEffect(() => { loadComments(); }, [loadComments]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="animate-spin text-violet" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-28 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to view your profile</h1>
        <p className="mt-2 text-sm text-white/60">
          Your comments, reviews and ratings live here once you have an account.
        </p>
        <Link to="/auth" className="btn-primary mt-6">Sign In / Create Account</Link>
      </div>
    );
  }

  const save = async () => {
    setSaving(true);
    await supabase
      .from('profiles')
      .update({ display_name: name.trim() || profile?.display_name || 'Gamer', avatar_color: color })
      .eq('id', user.id);
    await refreshProfile();
    setSaving(false);
    setEditing(false);
  };

  const removeComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    await supabase.from('comments').delete().eq('id', id);
    loadComments();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="card-surface p-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={profile?.display_name ?? 'Me'} color={profile?.avatar_color ?? '#a855f7'} size={72} />
          <div className="min-w-0 flex-1">
            {editing ? (
              <div className="space-y-3">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className="input-dark" aria-label="Display name" />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/50">Avatar colour:</span>
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`h-7 w-7 rounded-full transition-transform ${color === c ? 'scale-110 ring-2 ring-white' : ''}`}
                      style={{ background: c }}
                      aria-label={`Choose colour ${c}`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={save} disabled={saving} className="btn-primary !py-2 text-xs">
                    <Check size={14} /> {saving ? 'Saving…' : 'Save changes'}
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary !py-2 text-xs">
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-extrabold text-white">{profile?.display_name ?? 'Player'}</h1>
                <p className="mt-0.5 text-sm text-white/45">{user.email}</p>
                <p className="mt-1 text-xs text-white/30">
                  Member since {profile ? new Date(profile.created_at ?? Date.now()).toLocaleDateString() : 'recently'}
                </p>
              </>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-secondary !py-2 text-xs">
                <Pencil size={14} /> Edit Profile
              </button>
            )}
            <button
              onClick={async () => { await signOut(); navigate('/'); }}
              className="btn-secondary !border-red-500/40 !py-2 text-xs !text-red-300 hover:!border-red-400"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <h2 className="mt-10 flex items-center gap-2 text-lg font-bold text-white">
        <Pencil size={16} className="text-cyan-neon" /> Your comments & reviews
        <span className="text-sm font-normal text-white/40">({comments.length})</span>
      </h2>

      {comments.length === 0 ? (
        <div className="card-surface mt-4 flex flex-col items-center py-14 text-center">
          <p className="font-semibold text-white">You haven't posted yet</p>
          <p className="mt-1 text-sm text-white/50">Find a game you love and leave the first review.</p>
          <Link to="/explore" className="btn-primary mt-5">Explore Games</Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {comments.map((c) => {
            const game = getGame(c.game_slug);
            return (
              <div key={c.id} className="card-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {game && (
                      <Link to={`/game/${game.slug}`} className="text-xs font-semibold text-cyan-neon hover:text-cyan-soft">
                        {game.name}
                      </Link>
                    )}
                    <div className="mt-1 flex items-center gap-2">
                      {c.rating != null && <RatingStars rating={c.rating} size={12} />}
                      <span className="text-[11px] text-white/30">
                        {new Date(c.created_at).toLocaleDateString()} · {c.like_count ?? 0} likes
                        {c.parent_id ? ' · reply' : ''}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-white/75">{c.body}</p>
                  </div>
                  <button
                    onClick={() => removeComment(c.id)}
                    className="shrink-0 rounded-lg p-2 text-white/40 hover:bg-night-750 hover:text-red-400"
                    aria-label="Delete comment"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
