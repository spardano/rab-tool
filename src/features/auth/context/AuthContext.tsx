import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/shared/lib/supabaseClient';
import { AuthContextValue, UserProfile } from '../types';

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch or construct profile
  const fetchProfile = useCallback(async (userId: string, currentUser?: User) => {
    if (!isSupabaseConfigured) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data && !error) {
        setProfile({
          id: data.id,
          email: data.email || currentUser?.email || '',
          fullName: data.full_name || currentUser?.user_metadata?.full_name || 'Pengguna RAB',
          instansi: data.instansi || currentUser?.user_metadata?.instansi || '',
          avatarUrl: data.avatar_url || currentUser?.user_metadata?.avatar_url || '',
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        });
      } else {
        // Fallback to user metadata
        setProfile({
          id: userId,
          email: currentUser?.email || '',
          fullName: currentUser?.user_metadata?.full_name || currentUser?.user_metadata?.name || 'Pengguna RAB',
          instansi: currentUser?.user_metadata?.instansi || '',
          avatarUrl: currentUser?.user_metadata?.avatar_url || '',
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      if (currentUser) {
        setProfile({
          id: userId,
          email: currentUser.email || '',
          fullName: currentUser.user_metadata?.full_name || 'Pengguna RAB',
          instansi: currentUser.user_metadata?.instansi || '',
        });
      }
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    // Get current active session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        fetchProfile(currentSession.user.id, currentSession.user);
      }
      setIsLoading(false);
    });

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        await fetchProfile(newSession.user.id, newSession.user);
      } else {
        setProfile(null);
        try {
          localStorage.removeItem('rab-builder:v1');
          localStorage.clear();
          sessionStorage.clear();
        } catch {
          // ignore
        }
        window.dispatchEvent(new CustomEvent('app:logout'));
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signInWithEmail = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { error: new Error('Supabase belum dikonfigurasi di file .env') };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error: error ? new Error(error.message) : null };
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName: string,
    instansi?: string
  ) => {
    if (!isSupabaseConfigured) {
      return { error: new Error('Supabase belum dikonfigurasi di file .env') };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          instansi: instansi || '',
        },
      },
    });

    if (!error && data.user) {
      // Upsert to profiles table if trigger hasn't fired yet
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          email,
          full_name: fullName,
          instansi: instansi || '',
          updated_at: new Date().toISOString(),
        });
      } catch (upsertErr) {
        console.warn('Profile upsert fallback warning:', upsertErr);
      }
    }

    return { error: error ? new Error(error.message) : null };
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      return { error: new Error('Supabase belum dikonfigurasi di file .env') };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + window.location.pathname,
      },
    });
    return { error: error ? new Error(error.message) : null };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    try {
      localStorage.removeItem('rab-builder:v1');
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('app:logout'));
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isLoading,
        isConfigured: isSupabaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

