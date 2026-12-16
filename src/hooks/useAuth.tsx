import React, { createContext, useContext, useState } from 'react';
import type { AuthConfigStatus, UserProfile } from '../types/user';
import {
  type AuthSession,
  GUEST_USER,
  getAuthConfig,
  loadStoredSession,
  signInWithEmail,
  signOutSession,
  signUpWithEmail
} from '../services/authService';

interface AuthContextValue {
  user: UserProfile;
  session: AuthSession | null;
  authConfig: AuthConfigStatus;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  updateSession: (next: AuthSession | null) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const authConfig = getAuthConfig();

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const next = await signInWithEmail(email, password);
      setSession(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    setLoading(true);
    setError(null);
    try {
      const next = await signUpWithEmail(email, password, displayName);
      if (next) {
        setSession(next);
        return true;
      }
      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await signOutSession(session);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: session ? session.user : GUEST_USER,
        session,
        authConfig,
        loading,
        error,
        signIn,
        signUp,
        signOut,
        updateSession: (next) => setSession(next),
        clearError: () => setError(null)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
