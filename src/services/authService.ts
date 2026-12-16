import type { AuthConfigStatus, UserProfile } from '../types/user';

function getSupabaseCreds(): { url?: string; anonKey?: string } {
  const override = (globalThis as any).__MR_QUANT_TEST_SUPABASE__;
  if (override) return override;
  return {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  };
}
const SESSION_KEY = 'mr_quant_auth_session';

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  user: UserProfile;
}

export function getAuthConfig(): AuthConfigStatus {
  const { url, anonKey } = getSupabaseCreds();
  const configured = Boolean(url && anonKey);
  return {
    configured,
    providerName: configured ? 'Supabase Auth' : 'Guest Mode (No Backend Configured)'
  };
}

export const GUEST_USER: UserProfile = {
  id: 'guest',
  email: '',
  displayName: 'Guest Researcher',
  mode: 'guest'
};

export function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.accessToken || !parsed.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

function buildSessionFromTokenPayload(data: any, fallbackUser?: UserProfile): AuthSession {
  const expiresInSec = typeof data.expires_in === 'number' ? data.expires_in : 3600;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + expiresInSec * 1000,
    user: data.user
      ? {
          id: data.user.id || fallbackUser?.id || '',
          email: data.user.email || fallbackUser?.email || '',
          displayName:
            data.user.user_metadata?.display_name ||
            data.user.email?.split('@')[0] ||
            fallbackUser?.displayName ||
            'Student',
          mode: 'authenticated'
        }
      : fallbackUser || GUEST_USER
  };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthSession> {
  const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Cloud authentication is not configured. Continuing in offline Guest Mode.');
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY
    },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error_description || data?.msg || 'Sign in failed.');
  }
  const session = buildSessionFromTokenPayload(data);
  saveStoredSession(session);
  return session;
}

export async function signUpWithEmail(email: string, password: string, displayName: string): Promise<AuthSession | null> {
  const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Cloud authentication is not configured. Guest Mode remains fully functional.');
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY
    },
    body: JSON.stringify({
      email,
      password,
      data: { display_name: displayName || email.split('@')[0] }
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.msg || data?.error_description || 'Registration failed.');
  }
  if (!data.access_token) {
    return null;
  }
  const session = buildSessionFromTokenPayload(data);
  saveStoredSession(session);
  return session;
}

export async function refreshAuthSession(session: AuthSession): Promise<AuthSession> {
  const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Cloud authentication is not configured.');
  }
  if (!session.refreshToken) {
    saveStoredSession(null);
    throw new Error('Session expired and no refresh token is available. Please sign in again.');
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY
    },
    body: JSON.stringify({ refresh_token: session.refreshToken })
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    saveStoredSession(null);
    throw new Error(data?.error_description || data?.msg || 'Session expired. Please sign in again.');
  }
  const next = buildSessionFromTokenPayload(data, session.user);
  saveStoredSession(next);
  return next;
}

export async function ensureValidSession(session: AuthSession): Promise<AuthSession> {
  const skewMs = 60_000;
  if (session.expiresAt && Date.now() >= session.expiresAt - skewMs) {
    return refreshAuthSession(session);
  }
  return session;
}

export async function signOutSession(session: AuthSession | null): Promise<void> {
  const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  if (session?.accessToken && SUPABASE_URL && SUPABASE_ANON_KEY) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.accessToken}`
        }
      });
    } catch {
      // Ignore network errors during logout
    }
  }
  saveStoredSession(null);
}
