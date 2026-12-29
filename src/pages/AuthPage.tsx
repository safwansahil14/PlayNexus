import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Gamepad2, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">You're signed in</h1>
        <p className="mt-2 text-sm text-white/60">Head to your profile to manage your account.</p>
        <Link to="/profile" className="btn-primary mt-6">Go to Profile</Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = mode === 'signin'
      ? await signIn(email.trim(), password)
      : await signUp(email.trim(), password, displayName.trim());
    setBusy(false);
    if (result.error) setError(result.error);
    else navigate(from, { replace: true });
  };

  return (
    <div className="relative mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet shadow-glow-violet">
          <Gamepad2 size={26} className="text-white" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-1.5 text-sm text-white/50">
          {mode === 'signin'
            ? 'Sign in to review games, rate and join discussions.'
            : 'Join the community — it takes less than a minute.'}
        </p>
      </div>

      <form onSubmit={submit} className="card-surface space-y-4 p-6">
        {mode === 'signup' && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-white/60">Display name</label>
            <div className="relative">
              <UserIcon size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. NightOwlGamer"
                maxLength={24}
                required
                className="input-dark pl-10"
              />
            </div>
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/60">Email</label>
          <div className="relative">
            <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="input-dark pl-10"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-white/60">Password</label>
          <div className="relative">
            <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="input-dark pl-10"
            />
          </div>
        </div>

        {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-white/50">
          {mode === 'signin' ? "New to GameVault? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); }}
            className="font-semibold text-cyan-neon hover:text-cyan-soft"
          >
            {mode === 'signin' ? 'Create an account' : 'Sign in instead'}
          </button>
        </p>
      </form>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-white/30">
        Your account keeps your comments, reviews and ratings across visits. Guests can still browse
        every game and read all discussions.
      </p>
    </div>
  );
}
