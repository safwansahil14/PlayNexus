import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ALL_GAMES } from '@/data/games-index';
import { CATEGORIES } from '@/data/categories';
import { GameCard } from '@/components/GameCard';
import { useDownload } from '@/context/DownloadContext';
import type { Game, Platform } from '@/data/types';

const PLATFORMS: Platform[] = ['PC', 'Android', 'iOS', 'PlayStation', 'Xbox', 'Nintendo Switch', 'macOS'];
const SORTS = [
  { id: 'popular', label: 'Most Popular' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'recent', label: 'Recently Added' },
  { id: 'az', label: 'A–Z' },
] as const;

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const { openDownload } = useDownload();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [genre, setGenre] = useState(params.get('genre') ?? 'all');
  const [platform, setPlatform] = useState('all');
  const [pricing, setPricing] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<string>(params.get('sort') ?? 'popular');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const q = params.get('q');
    if (q !== null) setQuery(q);
    const g = params.get('genre');
    if (g) setGenre(g);
    const s = params.get('sort');
    if (s) setSort(s);
  }, [params]);

  const results = useMemo(() => {
    let list: Game[] = ALL_GAMES;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((g) => g.name.toLowerCase().includes(q) || g.developer.toLowerCase().includes(q));
    if (genre !== 'all') list = list.filter((g) => g.genres.includes(genre));
    if (platform !== 'all') list = list.filter((g) => g.platforms.includes(platform as Platform));
    if (pricing !== 'all') list = list.filter((g) => g.pricing === pricing);
    if (minRating > 0) list = list.filter((g) => (g.rating ?? 0) >= minRating);

    const sorted = [...list];
    switch (sort) {
      case 'rating': sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.popularity - a.popularity); break;
      case 'az': sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'recent': sorted.sort((a, b) => b.popularity * 0.1 - a.popularity * 0.1); break;
      default: sorted.sort((a, b) => b.popularity - a.popularity);
    }
    return sorted;
  }, [query, genre, platform, pricing, minRating, sort]);

  const activeFilters = [genre !== 'all', platform !== 'all', pricing !== 'all', minRating > 0].filter(Boolean).length;

  const clearAll = () => {
    setGenre('all'); setPlatform('all'); setPricing('all'); setMinRating(0);
    setParams({});
  };

  const selectCls =
    'w-full rounded-xl border border-night-600 bg-night-850 px-3 py-2.5 text-sm text-white focus:border-violet focus:outline-none';

  const filterPanel = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-white/60">Genre</label>
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className={selectCls}>
          <option value="all">All genres</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-white/60">Platform</label>
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={selectCls}>
          <option value="all">All platforms</option>
          {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-white/60">Pricing</label>
        <select value={pricing} onChange={(e) => setPricing(e.target.value)} className={selectCls}>
          <option value="all">Free & paid</option>
          <option value="FREE">FREE</option>
          <option value="FREE TO PLAY">FREE TO PLAY</option>
          <option value="PAID">PAID</option>
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-white/60">Minimum rating</label>
        <div className="flex gap-1.5">
          {[0, 3, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => setMinRating(r)}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                minRating === r ? 'border-violet bg-violet/20 text-white' : 'border-night-600 text-white/50 hover:border-violet/50'
              }`}
            >
              {r === 0 ? 'Any' : `${r}+`}
            </button>
          ))}
        </div>
      </div>
      {activeFilters > 0 && (
        <button onClick={clearAll} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-night-600 py-2 text-xs font-semibold text-white/60 hover:border-cyan-neon hover:text-cyan-neon">
          <X size={13} /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="section-title">Explore Games</h1>
      <p className="mt-1 text-sm text-white/50">
        {ALL_GAMES.length} games · live search and filters · every download links to an official store.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (params.get('q')) setParams({}); }}
            placeholder="Search by game or developer…"
            className="input-dark !py-3 pl-11"
            aria-label="Search games by name"
          />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${selectCls} sm:w-48`}>
          {SORTS.map((s) => <option key={s.id} value={s.id}>Sort: {s.label}</option>)}
        </select>
        <button onClick={() => setShowFilters((v) => !v)} className="btn-secondary lg:hidden">
          <SlidersHorizontal size={15} /> Filters {activeFilters > 0 && `(${activeFilters})`}
        </button>
      </div>

      <div className="mt-6 flex gap-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="card-surface sticky top-24 p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
              <SlidersHorizontal size={15} className="text-cyan-neon" /> Filters
            </h3>
            {filterPanel}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {showFilters && (
            <div className="card-surface mb-5 p-5 lg:hidden">{filterPanel}</div>
          )}
          {results.length === 0 ? (
            <div className="card-surface flex flex-col items-center py-20 text-center">
              <Search size={36} className="text-night-600" />
              <p className="mt-4 font-semibold text-white">No games match your search</p>
              <p className="mt-1 text-sm text-white/50">Try a different name or clear some filters.</p>
              <button onClick={clearAll} className="btn-secondary mt-6">Clear filters</button>
            </div>
          ) : (
            <>
              <p className="mb-4 text-xs text-white/40">{results.length} games found</p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((g) => (
                  <GameCard key={g.slug} game={g} onDownload={openDownload} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
