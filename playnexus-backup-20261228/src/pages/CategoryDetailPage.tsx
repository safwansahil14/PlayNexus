import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CATEGORIES, CATEGORY_BY_ID } from '@/data/categories';
import { ALL_GAMES } from '@/data/games-index';
import { GameCard } from '@/components/GameCard';
import { useDownload } from '@/context/DownloadContext';

export function CategoryDetailPage() {
  const { categoryId } = useParams();
  const { openDownload } = useDownload();
  const category = categoryId ? CATEGORY_BY_ID[categoryId] : undefined;

  if (!category) return <Navigate to="/categories" replace />;

  const games = ALL_GAMES.filter((g) => g.genres.includes(category.id))
    .sort((a, b) => b.popularity - a.popularity);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Link to="/categories" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-cyan-neon">
        <ArrowLeft size={15} /> All categories
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <h1 className="section-title">{category.name}</h1>
        <span className="rounded-lg bg-violet/20 px-2.5 py-1 text-xs font-bold text-violet-soft">
          {games.length} games
        </span>
      </div>
      <p className="mt-1 text-sm text-white/50">{category.description}</p>

      {games.length === 0 ? (
        <div className="card-surface mt-8 py-16 text-center text-sm text-white/50">
          No games in this category yet — the catalog is growing.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {games.map((g) => (
            <GameCard key={g.slug} game={g} onDownload={openDownload} />
          ))}
        </div>
      )}

      <div className="mt-12 flex flex-wrap gap-2">
        {CATEGORIES.filter((c) => c.id !== category.id).slice(0, 8).map((c) => (
          <Link
            key={c.id}
            to={`/categories/${c.id}`}
            className="rounded-full border border-night-600 px-4 py-1.5 text-xs font-medium text-white/60 transition-colors hover:border-cyan-neon hover:text-cyan-neon"
          >
            {c.name.split('/')[0].trim()}
          </Link>
        ))}
      </div>
    </div>
  );
}
