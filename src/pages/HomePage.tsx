import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { getFeatured, getTrending, getMostPopular } from '@/data/games-index';
import { ALL_GAMES } from '@/data/games-index';
import { CATEGORIES } from '@/data/categories';
import { CURRENCIES } from '@/data/currencies';
import { GameCard } from '@/components/GameCard';
import { useDownload } from '@/context/DownloadContext';
import type { Game } from '@/data/types';
import * as Icons from 'lucide-react';

function GameRow({ title, subtitle, games, moreTo }: { title: string; subtitle: string; games: Game[]; moreTo: string }) {
  const { openDownload } = useDownload();
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="mt-1 text-sm text-white/50">{subtitle}</p>
        </div>
        <Link to={moreTo} className="flex items-center gap-1 text-sm font-semibold text-cyan-neon hover:text-cyan-soft">
          View all <ArrowRight size={15} />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {games.slice(0, 4).map((g) => (
          <GameCard key={g.slug} game={g} onDownload={openDownload} />
        ))}
      </div>
    </section>
  );
}

function CurrencyRow() {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="section-title">Popular Game Currencies</h2>
          <p className="mt-1 text-sm text-white/50">Official top-up packages, straight from the source stores.</p>
        </div>
        <Link to="/currencies" className="flex items-center gap-1 text-sm font-semibold text-cyan-neon hover:text-cyan-soft">
          All currencies <ArrowRight size={15} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {CURRENCIES.slice(0, 5).map((c) => (
          <Link
            key={c.slug}
            to="/currencies"
            className="card-surface overflow-hidden transition-all hover:-translate-y-1 hover:border-cyan-neon/50"
          >
            <div className="relative h-24">
              <img src={c.icon} alt="" className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-night-950/55" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center">
                <span className="text-sm font-bold text-white">{c.currencyName.split(' (')[0]}</span>
                <span className="text-[10px] text-cyan-neon">{c.gameName}</span>
              </div>
            </div>
            <div className="p-3 text-center">
              <span className="text-[11px] text-white/50">from {c.packs[0].price}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { openDownload } = useDownload();
  const featured = getFeatured();
  const trending = getTrending();
  const popular = getMostPopular(8);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/explore?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow">
        <div className="absolute inset-0">
          <img src={featured[0]?.banner} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-night-950/60 via-night-950/80 to-night-950" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 text-center sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet/40 bg-violet/10 px-4 py-1.5 text-xs font-semibold text-violet-soft">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-neon" />
            {ALL_GAMES.length}+ games · one platform
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-6xl">
            ALL YOUR GAMES.
            <span className="block bg-gradient-to-r from-violet-soft via-violet to-cyan-neon bg-clip-text text-transparent">
              ONE DESTINATION.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
            Discover your next favourite game, explore hundreds of titles, check prices, and access
            official downloads — all from one place.
          </p>
          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search Fortnite, Elden Ring, Genshin…"
                className="input-dark !py-3.5 pl-11"
                aria-label="Search games"
              />
            </div>
            <button type="submit" className="btn-primary !px-6">Search</button>
          </form>
          <Link to="/explore" className="btn-cyan mt-6 inline-flex !px-8 !py-3.5 text-base">
            Explore Games <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <GameRow
        title="Featured Games"
        subtitle="Hand-picked standouts from across the platform."
        games={featured}
        moreTo="/explore?sort=popular"
      />
      <GameRow
        title="Trending Now"
        subtitle="What the community is playing this week."
        games={trending}
        moreTo="/explore?sort=popular"
      />
      <CurrencyRow />

      {/* Categories */}
      <section className="mx-auto mt-16 max-w-7xl px-4">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="section-title">Popular Categories</h2>
            <p className="mt-1 text-sm text-white/50">Jump straight into the genre you love.</p>
          </div>
          <Link to="/categories" className="flex items-center gap-1 text-sm font-semibold text-cyan-neon hover:text-cyan-soft">
            All categories <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.slice(0, 6).map((c) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[c.icon] ?? Icons.Sparkles;
            return (
              <Link
                key={c.id}
                to={`/categories/${c.id}`}
                className="card-surface group flex flex-col items-center p-5 text-center transition-all hover:-translate-y-1 hover:border-violet/60 hover:shadow-glow-violet"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-night-750 text-cyan-neon transition-colors group-hover:bg-violet group-hover:text-white">
                  <Icon size={22} />
                </span>
                <span className="mt-3 text-xs font-semibold leading-tight text-white">
                  {c.name.split('/')[0].trim()}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <GameRow
        title="Most Popular"
        subtitle="The all-time community favourites."
        games={popular}
        moreTo="/explore?sort=popular"
      />

      {/* CTA strip */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <div className="card-surface relative overflow-hidden bg-gradient-to-r from-violet-deep/30 via-night-850 to-cyan-neon/10 p-10 text-center sm:p-14">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to find your next game?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/60">
            Browse the full library with live search, filters and honest pricing labels. Every
            download button links straight to the official store.
          </p>
          <Link to="/explore" className="btn-primary mt-7 inline-flex !px-8 !py-3.5">
            Explore Games <ChevronRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
