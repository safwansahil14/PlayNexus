import {
  createContext, useContext, useEffect, useState, useMemo, useCallback, type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

export interface Profile {
  id: string;
  display_name: string;
  avatar_color: string;
  created_at?: string;
  is_moderator?: boolean;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isModerator: boolean;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function friendlyError(message: string): string {
  if (message.includes('already registered') || message.includes('already exists')) {
    return 'That email already has an account. Try signing in instead.';
  }
  if (message.includes('Invalid login credentials')) {
    return 'Wrong email or password. Please try again.';
  }
  if (message.includes('at least 6')) {
    return 'Password must be at least 6 characters.';
  }
  if (message.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isModerator, setIsModerator] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_color, created_at')
      .eq('id', userId)
      .maybeSingle();
    if (data) setProfile(data as Profile);
    else {
      const fallback = `Gamer${userId.slice(0, 4)}`;
      const color = ['#a855f7', '#22d3ee', '#f472b6', '#34d399'][Math.floor(Math.random() * 4)];
      const { data: created } = await supabase
        .from('profiles')
        .insert({ display_name: fallback, avatar_color: color })
        .select('id, display_name, avatar_color, created_at')
        .maybeSingle();
      if (created) setProfile(created as Profile);
      else setProfile({ id: userId, display_name: fallback, avatar_color: color });
    }
  }, []);

  const refreshIsModerator = useCallback(async () => {
    const { data } = await supabase.rpc('get_is_moderator');
    setIsModerator(data === true);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        await loadProfile(data.session.user.id);
        await refreshIsModerator();
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        setIsModerator(false);
      } else if (newSession?.user) {
        (async () => {
          await loadProfile(newSession.user.id);
          await refreshIsModerator();
        })();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile, refreshIsModerator]);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return { error: friendlyError(error.message) };
      if (data.session?.user) {
        await supabase
          .from('profiles')
          .upsert({ id: data.session.user.id, display_name: displayName || `Gamer${data.session.user.id.slice(0, 4)}` });
        await loadProfile(data.session.user.id);
      }
      return { error: null };
    },
    [loadProfile],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? friendlyError(error.message) : null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      session, user: session?.user ?? null, profile, isModerator, loading, signUp, signIn, signOut,
      refreshProfile: async () => {
        if (session?.user) await loadProfile(session.user.id);
      },
    }),
    [session, profile, isModerator, loading, signUp, signIn, signOut, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
