import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, MessageSquare, Star, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/Avatar';
import { RatingStars } from '@/components/RatingStars';
import { getGame } from '@/data/games-index';
import type { CommentRow } from '@/components/CommentSection';

interface CommunityComment extends CommentRow {
  profiles?: { display_name: string; avatar_color: string } | null;
  like_count?: number;
}

export function CommunityPage() {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('comments')
      .select('*, profiles(display_name, avatar_color), comment_likes(count)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (err) {
      setError('Community data is unavailable right now. Browsing still works everywhere else.');
      setLoading(false);
      return;
    }
    let rows = (data as never as Array<CommunityComment & { comment_likes: { count: number }[] }>) ?? [];
    if (user) {
      const { data: likes } = await supabase.from('comment_likes').select('comment_id').eq('user_id', user.id);
      const liked = new Set((likes ?? []).map((l) => l.comment_id));
      rows = rows.map((r) => ({ ...r, like_count: r.comment_likes?.[0]?.count ?? 0, liked_by_me: liked.has(r.id) }));
    } else {
      rows = rows.map((r) => ({ ...r, like_count: r.comment_likes?.[0]?.count ?? 0 }));
    }
    setComments(rows);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const rated = comments.filter((c) => c.rating != null);
  const avgRating = rated.length ? rated.reduce((s, c) => s + (c.rating ?? 0), 0) / rated.length : null;
  const gameOf = (slug: string) => getGame(slug);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/20 text-violet-soft">
          <Users size={22} />
        </span>
        <div>
          <h1 className="section-title">Community</h1>
          <p className="mt-0.5 text-sm text-white/50">Reviews, ratings and discussions from players.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card-surface p-4 text-center">
          <MessageSquare size={18} className="mx-auto text-cyan-neon" />
          <p className="mt-2 text-xl font-extrabold text-white">{comments.length}</p>
          <p className="text-[11px] text-white/40">Comments & replies</p>
        </div>
        <div className="card-surface p-4 text-center">
          <Star size={18} className="mx-auto text-amber-400" />
          <p className="mt-2 text-xl font-extrabold text-white">{avgRating ? avgRating.toFixed(1) : '—'}</p>
          <p className="text-[11px] text-white/40">Average review</p>
        </div>
        <div className="card-surface p-4 text-center">
          <Users size={18} className="mx-auto text-violet-soft" />
          <p className="mt-2 text-xl font-extrabold text-white">{new Set(comments.map((c) => c.user_id)).size}</p>
          <p className="text-[11px] text-white/40">Active voices</p>
        </div>
        <div className="card-surface p-4 text-center">
          <TrendingUp size={18} className="mx-auto text-cyan-neon" />
          <p className="mt-2 text-xl font-extrabold text-white">{comments.filter((c) => c.rating != null).length}</p>
          <p className="text-[11px] text-white/40">Written reviews</p>
        </div>
      </div>

      {!user && (
        <div className="card-surface mt-6 flex flex-wrap items-center justify-between gap-3 border-violet/40 p-5">
          <p className="text-sm text-white/60">Browsing as a guest — you can read everything. Sign in to post, like and review.</p>
          <Link to="/auth" className="btn-primary !py-2 text-xs">Sign In / Create Account</Link>
        </div>
      )}

      <h2 className="mt-10 text-lg font-bold text-white">Latest activity</h2>

      {loading ? (
        <div className="mt-4 space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 w-full" />)}
        </div>
      ) : error ? (
        <div className="card-surface mt-4 p-6 text-center text-sm text-white/60">{error}</div>
      ) : comments.length === 0 ? (
        <div className="card-surface mt-4 flex flex-col items-center py-16 text-center">
          <MessageSquare size={36} className="text-night-600" />
          <p className="mt-4 font-semibold text-white">No discussions yet</p>
          <p className="mt-1 max-w-sm text-sm text-white/50">
            Be the first to review a game. Open any game page and share your experience.
          </p>
          <Link to="/explore" className="btn-primary mt-6">Find a game to review</Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {comments.filter((c) => !c.parent_id).map((c) => {
            const game = gameOf(c.game_slug);
            const name = c.profiles?.display_name ?? 'Player';
            return (
              <div key={c.id} className="card-surface p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={name} color={c.profiles?.avatar_color ?? '#a855f7'} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">{name}</span>
                      {c.rating != null && <RatingStars rating={c.rating} size={12} />}
                      <span className="text-[11px] text-white/35">
                        {new Date(c.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {game && (
                      <Link to={`/game/${game.slug}`} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-neon hover:text-cyan-soft">
                        on {game.name}
                      </Link>
                    )}
                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-white/75">{c.body}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-white/40">
                      <span className="inline-flex items-center gap-1"><Star size={11} /> {c.like_count ?? 0} likes</span>
                      {game && <Link to={`/game/${game.slug}`} className="font-medium text-cyan-neon hover:text-cyan-soft">Join the discussion</Link>}
                    </div>
                  </div>
                  {game && (
                    <img src={game.cover} alt="" className="hidden h-16 w-24 rounded-lg object-cover sm:block" loading="lazy" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
