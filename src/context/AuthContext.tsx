import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface UserSession {
  id?: string;
  email: string;
  name: string;
  plan: 'free' | 'rider' | 'basic' | 'creator';
  credits: number;
}

interface AuthContextValue {
  user: UserSession | null;
  accessToken: string | null;
  isLiveBackend: boolean;
  loadingAuth: boolean;
  login: (email: string, name?: string) => void;
  signInWithEmail: (email: string, password: string, isSignup: boolean) => Promise<{ error?: string }>;
  sendMagicLink: (email: string, redirectTo?: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  activatePlan: (plan: 'rider' | 'basic' | 'creator', addedCredits: number) => void;
  topUpCredits: (addedCredits: number) => void;
  spendCredits: (amount: number) => boolean;
}

const STORAGE_KEY = 'videofx_india_session_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  });
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(isSupabaseConfigured);

  const fetchServerProfile = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        profile?: {
          id: string;
          email: string;
          full_name?: string;
          plan: 'free' | 'rider' | 'basic' | 'creator';
          credits: number;
        };
      };
      if (data.profile) {
        setUser({
          id: data.profile.id,
          email: data.profile.email,
          name: data.profile.full_name || data.profile.email.split('@')[0] || 'Rider',
          plan: data.profile.plan,
          credits: data.profile.credits,
        });
      }
    } catch {
      // Ignore network hiccups during initial mount
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoadingAuth(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const session = data.session;
      if (session?.access_token && session.user) {
        setAccessToken(session.access_token);
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.email?.split('@')[0] || 'Rider',
          plan: 'free',
          credits: 0,
        });
        fetchServerProfile(session.access_token);
      }
      setLoadingAuth(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token && session.user) {
        setAccessToken(session.access_token);
        fetchServerProfile(session.access_token);
      } else {
        setAccessToken(null);
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [fetchServerProfile]);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [user]);

  const refreshProfile = useCallback(async () => {
    if (isSupabaseConfigured && accessToken) {
      await fetchServerProfile(accessToken);
    }
  }, [accessToken, fetchServerProfile]);

  const login = (email: string, name?: string) => {
    if (isSupabaseConfigured) return;
    const cleanEmail = email.trim() || 'rider@videofx.in';
    const derivedName = name?.trim() || cleanEmail.split('@')[0] || 'Rider';
    setUser((prev) =>
      prev && prev.email === cleanEmail
        ? prev
        : {
            email: cleanEmail,
            name: derivedName,
            plan: 'rider',
            credits: 120,
          }
    );
  };

  const signInWithEmail = async (
    email: string,
    password: string,
    isSignup: boolean
  ): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      login(email);
      return {};
    }

    const result = isSignup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      return { error: result.error.message };
    }
    if (isSignup && !result.data.session) {
      return { error: 'Account created! Check your email inbox to confirm before logging in.' };
    }
    return {};
  };

  const sendMagicLink = async (email: string, redirectTo?: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      login(email);
      return {};
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo || window.location.origin },
    });
    return error ? { error: error.message } : {};
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setAccessToken(null);
  };

  const activatePlan = (plan: 'rider' | 'basic' | 'creator', addedCredits: number) => {
    if (isSupabaseConfigured) return;
    setUser((prev) => {
      if (!prev) {
        return {
          email: 'creator@videofx.in',
          name: 'Indian Rider',
          plan,
          credits: addedCredits,
        };
      }
      return {
        ...prev,
        plan,
        credits: prev.credits + addedCredits,
      };
    });
  };

  const topUpCredits = (addedCredits: number) => {
    if (isSupabaseConfigured) return;
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, credits: prev.credits + addedCredits };
    });
  };

  const spendCredits = (amount: number): boolean => {
    if (isSupabaseConfigured) return true;
    if (user && user.credits < amount) return false;
    setUser((prev) => {
      const base: UserSession = prev ?? {
        email: 'demo.rider@videofx.in',
        name: 'Demo Rider',
        plan: 'rider',
        credits: 120,
      };
      if (base.credits < amount) return base;
      return { ...base, credits: Math.max(0, base.credits - amount) };
    });
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLiveBackend: isSupabaseConfigured,
        loadingAuth,
        login,
        signInWithEmail,
        sendMagicLink,
        logout,
        refreshProfile,
        activatePlan,
        topUpCredits,
        spendCredits,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
