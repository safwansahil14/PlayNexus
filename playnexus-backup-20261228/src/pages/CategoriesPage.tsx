import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { ALL_GAMES } from '@/data/games-index';
import * as Icons from 'lucide-react';

export function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="section-title">Categories</h1>
      <p className="mt-1 text-sm text-white/50">Browse {ALL_GAMES.length} games across {CATEGORIES.length} genres.</p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => {
          const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[c.icon] ?? Icons.Sparkles;
          const count = ALL_GAMES.filter((g) => g.genres.includes(c.id)).length;
          return (
            <Link
              key={c.id}
              to={`/categories/${c.id}`}
              className="card-surface group flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-violet/60 hover:shadow-glow-violet"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-night-750 text-cyan-neon transition-colors group-hover:bg-violet group-hover:text-white">
                <Icon size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-white">{c.name}</span>
                <span className="mt-0.5 block truncate text-xs text-white/50">{c.description}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-white/40 group-hover:text-cyan-neon">
                {count} <ArrowRight size={13} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
