import { Link } from 'react-router-dom';
import { Download, Users, Flame } from 'lucide-react';
import type { Game } from '@/data/types';
import { RatingStars } from './RatingStars';

function pricingStyle(pricing: Game['pricing']) {
  switch (pricing) {
    case 'FREE': return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
    case 'FREE TO PLAY': return 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40';
    case 'PAID': return 'bg-violet-500/20 text-violet-300 border-violet-400/40';
  }
}

export function PricingBadge({ pricing, price }: { pricing: Game['pricing']; price?: string }) {
  return (
    <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold tracking-wide ${pricingStyle(pricing)}`}>
      {pricing === 'PAID' ? price ? `$ ${price}` : 'PAID' : pricing}
    </span>
  );
}

interface CardProps {
  game: Game;
  onDownload: (game: Game) => void;
}

export function GameCard({ game, onDownload }: CardProps) {
  return (
    <div className="group card-surface overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-violet/60 hover:shadow-glow-violet">
      <Link to={`/game/${game.slug}`} className="block">
        <div className="relative aspect-[16/9] overflow-hidden">
          <img
            src={game.cover}
            alt={game.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/20 to-transparent" />
          <div className="absolute left-3 top-3 flex gap-1.5">
            <PricingBadge pricing={game.pricing} price={game.price} />
          </div>
          {game.popularity >= 90 && (
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-night-950/70 px-2 py-0.5 text-[10px] font-semibold text-amber-300 backdrop-blur">
              <Flame size={11} /> Hot
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="truncate font-semibold text-white group-hover:text-violet-soft">{game.name}</h3>
          <p className="mt-0.5 truncate text-xs text-white/50">{game.developer}</p>
          <p className="mt-2 line-clamp-2 min-h-[2.4rem] text-xs leading-relaxed text-white/60">
            {game.shortDescription}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <RatingStars rating={game.rating} />
            <span className="flex items-center gap-1 text-[10px] text-white/40">
              <Users size={11} /> {game.platforms.length} platforms
            </span>
          </div>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <button
          onClick={() => onDownload(game)}
          className="btn-cyan w-full !py-2 text-xs"
        >
          <Download size={14} /> DOWNLOAD
        </button>
      </div>
    </div>
  );
}
