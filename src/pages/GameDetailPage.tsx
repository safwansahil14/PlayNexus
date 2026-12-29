import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Download, ExternalLink, Calendar, Building2, Cpu, Monitor, Image as ImageIcon, Coins, ArrowLeft } from 'lucide-react';
import { getGame, getSimilarGames, PLATFORM_ICONS } from '@/data/games-index';
import { CURRENCIES } from '@/data/currencies';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useDownload } from '@/context/DownloadContext';
import { GameCard } from '@/components/GameCard';
import { RatingStars } from '@/components/RatingStars';
import { PricingBadge } from '@/components/GameCard';
import { CommentSection, type CommentRow } from '@/components/CommentSection';
import { Skeleton } from '@/components/Skeleton';
import type { Game } from '@/data/types';

interface RatingStats { avg: number | null; count: number; mine: number | null }

export function GameDetailPage() {
  const { slug } = useParams();
  const game = slug ? getGame(slug) : undefined;
  const { openDownload } = useDownload();
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [stats, setStats] = useState<RatingStats>({ avg: null, count: 0, mine: null });
  const [activeShot, setActiveShot] = useState(0);

  const loadComments = useCallback(async () => {
    if (!game) return;
    setCommentsLoading(true);
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(display_name, avatar_color), comment_likes(count)')
      .eq('game_slug', game.slug)
      .order('created_at', { ascending: false });
    let rows: CommentRow[] = ((data as never as Array<CommentRow & { comment_likes: { count: number }[] }>) ?? []).map((r) => ({
      ...r,
      like_count: r.comment_likes?.[0]?.count ?? 0,
    }));
    if (user) {
      const { data: likes } = await supabase.from('comment_likes').select('comment_id').eq('user_id', user.id);
      const liked = new Set((likes ?? []).map((l) => l.comment_id));
      rows = rows.map((r) => ({
        ...r,
        liked_by_me: liked.has(r.id),
      }));
    }
    setComments(rows);
    setCommentsLoading(false);
  }, [game, user]);

  const loadStats = useCallback(async () => {
    if (!game) return;
    const { data } = await supabase
      .from('comments')
      .select('rating, user_id')
      .eq('game_slug', game.slug)
      .not('rating', 'is', null);
    const withRating = (data ?? []) as { rating: number; user_id: string }[];
    const avg = withRating.length ? withRating.reduce((s, r) => s + r.rating, 0) / withRating.length : null;
    setStats({
      avg,
      count: withRating.length,
      mine: user ? withRating.find((r) => r.user_id === user.id)?.rating ?? null : null,
    });
  }, [game, user]);

  useEffect(() => {
    loadComments();
    loadStats();
  }, [loadComments, loadStats]);

  if (!game) return <Navigate to="/explore" replace />;

  const similar = getSimilarGames(game as Game);
  const currencies = CURRENCIES.filter((c) => game.currencySlugs?.includes(c.slug) || c.gameSlug === game.slug);

  return (
    <div className="animate-fade-up">
      {/* Banner */}
      <div className="relative h-56 sm:h-72 lg:h-80">
        <img src={game.banner} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-night-950/20" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-5 px-4 pb-6">
            <img
              src={game.cover}
              alt={game.name}
              className="hidden h-36 w-56 rounded-2xl border border-night-600 object-cover shadow-card sm:block"
            />
            <div className="min-w-0 flex-1">
              <Link to="/explore" className="mb-2 inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-cyan-neon">
                <ArrowLeft size={13} /> Back to library
              </Link>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{game.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/60">
                <PricingBadge pricing={game.pricing} price={game.price} />
                {game.genres.map((g) => (
                  <Link key={g} to={`/categories/${g}`} className="rounded-lg bg-night-800/90 px-2 py-0.5 font-medium capitalize hover:text-cyan-neon">
                    {g.replace('-', ' ')}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col gap-10 lg:flex-row">
          {/* Main column */}
          <div className="min-w-0 flex-1 space-y-10">
            <section>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 rounded-xl border border-night-600 bg-night-850 px-4 py-2.5">
                  <RatingStars rating={stats.avg ?? game.rating} size={16} showValue />
                </div>
                {stats.count > 0 && (
                  <span className="text-xs text-white/45">{stats.count} community rating{stats.count === 1 ? '' : 's'}</span>
                )}
                {game.rating && (
                  <span className="text-[11px] text-white/30">(catalog rating shown until community ratings come in)</span>
                )}
              </div>
              <h2 className="section-title mt-6">About this game</h2>
              <p className="mt-3 leading-relaxed text-white/70">{game.description}</p>
              <h3 className="mt-6 text-lg font-bold text-white">Gameplay</h3>
              <p className="mt-2 leading-relaxed text-white/70">{game.gameplay}</p>
            </section>

            <section>
              <h2 className="section-title flex items-center gap-2">
                <ImageIcon size={20} className="text-cyan-neon" /> Screenshots
              </h2>
              <div className="mt-4 overflow-hidden rounded-2xl border border-night-700">
                <img src={game.screenshots[activeShot]} alt={`${game.name} screenshot`} className="aspect-video w-full object-cover" />
              </div>
              <div className="mt-3 flex gap-3">
                {game.screenshots.map((s, i) => (
                  <button
                    key={s + i}
                    onClick={() => setActiveShot(i)}
                    className={`h-16 w-28 overflow-hidden rounded-lg border-2 transition-all ${
                      activeShot === i ? 'border-cyan-neon shadow-glow-cyan' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={s} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h2 className="section-title">Community</h2>
              <p className="mt-1 text-sm text-white/50">Ratings, reviews and discussion for {game.name}.</p>
              <div className="mt-5">
                {commentsLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : (
                  <CommentSection gameId={game.slug} comments={comments} onChanged={() => { loadComments(); loadStats(); }} />
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="w-full shrink-0 space-y-5 lg:w-80">
            <div className="card-surface p-5">
              <h3 className="text-sm font-bold text-white">Get the game</h3>
              <p className="mt-1 text-xs text-white/45">
                Official sources only — we never host downloads.
              </p>
              <button onClick={() => openDownload(game as Game)} className="btn-cyan mt-4 w-full">
                <Download size={16} /> DOWNLOAD
              </button>
              <div className="mt-3 space-y-1.5">
                {game.storeLinks.map((l) => (
                  <a
                    key={l.platform + l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-night-600 px-3 py-2 text-xs text-white/70 transition-colors hover:border-violet hover:text-white"
                  >
                    <span className="flex items-center gap-2"><Monitor size={13} className="text-cyan-neon" /> {l.platform} — {l.label}</span>
                    <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </div>

            <div className="card-surface space-y-3 p-5 text-sm">
              <h3 className="text-sm font-bold text-white">Game info</h3>
              <div className="flex items-start gap-2 text-white/60">
                <Building2 size={15} className="mt-0.5 shrink-0 text-violet-soft" />
                <span>{game.developer} <span className="text-white/30">(developer)</span></span>
              </div>
              <div className="flex items-start gap-2 text-white/60">
                <Building2 size={15} className="mt-0.5 shrink-0 text-violet-soft" />
                <span>{game.publisher} <span className="text-white/30">(publisher)</span></span>
              </div>
              <div className="flex items-start gap-2 text-white/60">
                <Calendar size={15} className="mt-0.5 shrink-0 text-violet-soft" />
                <span>{game.releaseDate ?? 'Info needs updating'}</span>
              </div>
              <div className="flex items-start gap-2 text-white/60">
                <Coins size={15} className="mt-0.5 shrink-0 text-violet-soft" />
                <span>{game.pricing}{game.price && game.pricing === 'PAID' ? ` — ${game.price}` : ''}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {game.platforms.map((p) => (
                  <span key={p} className="rounded-lg bg-night-750 px-2.5 py-1 text-[11px] font-medium text-white/70">{p}</span>
                ))}
              </div>
            </div>

            {game.systemRequirements && (
              <div className="card-surface p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Cpu size={15} className="text-cyan-neon" /> PC requirements
                </h3>
                {(['minimum', 'recommended'] as const).map((tier) =>
                  game.systemRequirements?.[tier] ? (
                    <div key={tier} className="mt-3">
                      <p className="text-xs font-semibold capitalize text-white/60">{tier}</p>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-white/50">
                        {game.systemRequirements[tier]!.map((line) => <li key={line}>• {line}</li>)}
                      </ul>
                    </div>
                  ) : null,
                )}
              </div>
            )}

            {currencies.length > 0 && (
              <div className="card-surface p-5">
                <h3 className="text-sm font-bold text-white">In-game currency</h3>
                {currencies.map((c) => (
                  <a key={c.slug} href={c.purchaseUrl} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 rounded-xl border border-night-600 p-3 transition-colors hover:border-cyan-neon">
                    <img src={c.icon} alt="" className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-white">{c.currencyName}</span>
                      <span className="text-[10px] text-white/40">from {c.packs[0].price}</span>
                    </span>
                    <ExternalLink size={13} className="text-cyan-neon" />
                  </a>
                ))}
                <p className="mt-2 text-[10px] text-white/30">Purchases happen on the official store.</p>
              </div>
            )}
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-14">
            <h2 className="section-title">Similar games</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((g) => <GameCard key={g.slug} game={g} onDownload={openDownload} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
