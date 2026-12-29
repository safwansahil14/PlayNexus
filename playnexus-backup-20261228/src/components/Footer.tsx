import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';

export function Footer() {
  const links = [
    { to: '/explore', label: 'Explore Games' },
    { to: '/categories', label: 'Categories' },
    { to: '/currencies', label: 'Game Currencies' },
    { to: '/community', label: 'Community' },
    { to: '/auth', label: 'Sign In' },
  ];
  return (
    <footer className="mt-20 border-t border-night-700 bg-night-900/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet shadow-glow-violet">
              <Gamepad2 size={18} className="text-white" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Game<span className="text-cyan-neon">Vault</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/50">
            All your games. One destination. GameVault helps you discover games and reach
            official download and purchase pages — we never host files or sell anything directly.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">Discover</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-cyan-neon">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">A note on links</h4>
          <p className="mt-3 text-xs leading-relaxed text-white/50">
            Every DOWNLOAD and purchase button takes you to an official storefront such as Steam,
            the Epic Games Store, Google Play, the App Store, PlayStation Store or Xbox Store.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">Game information</h4>
          <p className="mt-3 text-xs leading-relaxed text-white/50">
            Prices, ratings and release details are shown only where reasonably known. Where data
            is missing we say “Check Official Store” instead of guessing.
          </p>
        </div>
      </div>
      <div className="border-t border-night-700/70 py-4 text-center text-[11px] text-white/30">
        GameVault — a game discovery hub. All game names and artwork belong to their respective owners.
      </div>
    </footer>
  );
}
