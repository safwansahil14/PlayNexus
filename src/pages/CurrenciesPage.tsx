import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Coins, ShieldCheck } from 'lucide-react';
import { CURRENCIES } from '@/data/currencies';
import { ALL_GAMES } from '@/data/games-index';

export function CurrenciesPage() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/20 text-violet-soft">
          <Coins size={22} />
        </span>
        <div>
          <h1 className="section-title">GAME CURRENCIES</h1>
          <p className="mt-0.5 text-sm text-white/50">
            Official top-up packages for the world's biggest games.
          </p>
        </div>
      </div>

      <div className="card-surface mt-6 flex items-start gap-3 border-cyan-neon/30 bg-cyan-neon/5 p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-cyan-neon" />
        <p className="text-xs leading-relaxed text-white/70">
          All purchases happen on the game's official store — GameVault never processes payments or
          sells currency directly. Prices are shown where officially listed; where they vary by
          region or platform, we say "Check Official Store".
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {CURRENCIES.map((c) => (
          <div key={c.slug} className="card-surface overflow-hidden transition-all hover:border-violet/50">
            <div className="relative h-32">
              <img src={c.icon} alt="" className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-night-950/80 text-lg font-bold text-cyan-neon">
                  {c.currencyName.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-white">{c.currencyName}</h3>
                  <p className="truncate text-[11px] text-white/50">
                    {c.gameName} · {c.platforms.slice(0, 3).join(', ')}
                    {c.platforms.length > 3 ? ` +${c.platforms.length - 3}` : ''}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4">
              {openSlug === c.slug ? (
                <div className="space-y-1.5">
                  {c.packs.map((p) => (
                    <div key={p.amount} className="flex items-center justify-between rounded-lg bg-night-800 px-3 py-2 text-xs">
                      <span className="font-medium text-white">{p.amount}</span>
                      <span className="flex items-center gap-2">
                        {p.bonus && <span className="text-[10px] text-cyan-neon">{p.bonus}</span>}
                        <span className="font-bold text-cyan-neon">{p.price}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/50">
                  {c.packs.length} official packages, from <span className="font-semibold text-white/80">{c.packs[0].price}</span> up to{' '}
                  <span className="font-semibold text-white/80">{c.packs[c.packs.length - 1].price}</span>.
                </p>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setOpenSlug(openSlug === c.slug ? null : c.slug)}
                  className="btn-secondary flex-1 !py-2 text-xs"
                >
                  {openSlug === c.slug ? 'Hide packages' : 'View packages'}
                </button>
                <a
                  href={c.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cyan flex-1 !py-2 text-xs"
                  title={`Buy on ${c.purchaseStore}`}
                >
                  <ExternalLink size={13} /> Buy Officially
                </a>
              </div>
              <p className="mt-2 text-center text-[10px] text-white/30">Opens {c.purchaseStore}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-white/50">Looking for the games themselves?</p>
        <Link to="/explore" className="btn-primary mt-4 inline-flex">Explore Games</Link>
      </div>
    </div>
  );
}
