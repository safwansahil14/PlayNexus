import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Gamepad2, Search, Menu, X, User as UserIcon, LogOut, LogIn } from 'lucide-react';
import { ALL_GAMES } from '@/data/games-index';
import { useAuth } from '@/context/AuthContext';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Games' },
  { to: '/categories', label: 'Categories' },
  { to: '/currencies', label: 'Game Currencies' },
  { to: '/community', label: 'Community' },
];

function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full text-xs font-bold text-night-950"
      style={{ background: color, width: size, height: size }}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function Navbar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef<HTMLDivElement>(null);
  const { user, profile, signOut } = useAuth();

  const results = query.trim().length >= 2
    ? ALL_GAMES.filter((g) => g.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const go = (slug: string) => {
    setQuery('');
    setOpen(false);
    setMenuOpen(false);
    navigate(`/game/${slug}`);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setOpen(false);
      setMenuOpen(false);
      navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-night-750 text-cyan-neon' : 'text-white/70 hover:bg-night-750 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-night-700/80 bg-night-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet shadow-glow-violet">
            <Gamepad2 size={18} className="text-white" />
          </span>
          <span className="hidden text-lg font-extrabold tracking-tight sm:block">
            Game<span className="text-cyan-neon">Vault</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls} end={n.to === '/'}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div ref={boxRef} className="relative ml-auto w-full max-w-xs">
          <form onSubmit={submit}>
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder="Search games…"
              className="input-dark !py-2 pl-9 text-sm"
              aria-label="Search games"
            />
          </form>
          {open && results.length > 0 && (
            <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-night-600 bg-night-850 shadow-card">
              {results.map((g) => (
                <button
                  key={g.slug}
                  onClick={() => go(g.slug)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-night-750"
                >
                  <img src={g.cover} alt="" className="h-9 w-14 rounded-md object-cover" loading="lazy" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-white">{g.name}</span>
                    <span className="block text-[11px] text-white/40">{g.genres.length} genres · {g.pricing}</span>
                  </span>
                </button>
              ))}
              <button
                onClick={() => { setOpen(false); navigate(`/explore?q=${encodeURIComponent(query.trim())}`); }}
                className="w-full border-t border-night-700 py-2 text-center text-xs font-semibold text-cyan-neon hover:bg-night-750"
              >
                See all results for “{query.trim()}”
              </button>
            </div>
          )}
        </div>

        <div className="relative hidden sm:block">
          {user ? (
            <button onClick={() => setUserMenu((v) => !v)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-night-750" aria-label="Account menu">
              <Avatar name={profile?.display_name ?? 'Me'} color={profile?.avatar_color ?? '#a855f7'} />
            </button>
          ) : (
            <Link to="/auth" className="btn-primary !px-4 !py-2 text-xs">
              <LogIn size={14} /> Sign In
            </Link>
          )}
          {user && userMenu && (
            <div className="absolute right-0 top-12 w-44 overflow-hidden rounded-xl border border-night-600 bg-night-850 py-1 shadow-card" onMouseLeave={() => setUserMenu(false)}>
              <Link to="/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-white hover:bg-night-750">
                <UserIcon size={15} /> My Profile
              </Link>
              <button
                onClick={() => { setUserMenu(false); signOut(); }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-white/80 hover:bg-night-750"
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-white lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-night-700 bg-night-950 px-4 pb-4 pt-2 lg:hidden">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-night-750 text-cyan-neon' : 'text-white/70'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <Link to="/auth" onClick={() => setMenuOpen(false)} className="btn-primary mt-2 w-full">
            {user ? 'My Profile' : 'Sign In'}
          </Link>
        </nav>
      )}
    </header>
  );
}
