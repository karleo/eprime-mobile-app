import * as Device from 'expo-device';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';

import { ApiError, apiRequest, setUnauthorizedHandler } from '@/lib/api';
import { clearToken, getToken, setToken } from '@/lib/token-storage';
import type { LoginResponse, MeResponse, User, UserContext } from '@/types/auth';

type Status = 'loading' | 'signedOut' | 'signedIn';

export type SignInResult = { ok: true } | { ok: false; needsTwoFactor: boolean; error: ApiError };

type AuthValue = {
  status: Status;
  user: User | null;
  context: UserContext | null;
  policiesRequired: boolean;
  signIn: (email: string, password: string, code?: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

function deviceName() {
  const model = Device.modelName ?? Device.deviceName ?? Platform.OS;
  return `eprime ${Platform.OS} (${model})`.slice(0, 255);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [context, setContext] = useState<UserContext | null>(null);
  const [policiesRequired, setPoliciesRequired] = useState(false);

  const resetSession = useCallback(async () => {
    await clearToken();
    setTokenState(null);
    setUser(null);
    setContext(null);
    setPoliciesRequired(false);
    setStatus('signedOut');
  }, []);

  // Restore the session on launch by loading the user with the stored token.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await getToken();
      if (!stored) {
        if (!cancelled) setStatus('signedOut');
        return;
      }
      try {
        const me = await apiRequest<MeResponse>('/auth/me', { token: stored, skipAuthHandler: true });
        if (cancelled) return;
        setTokenState(stored);
        setUser(me.user);
        setContext(me.context);
        setStatus('signedIn');
      } catch (error) {
        if (cancelled) return;
        // Drop the token only when the server rejected it (a network blip shouldn't
        // wipe a valid session); either way, show the login screen.
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          await clearToken();
        }
        setStatus('signedOut');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void resetSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [resetSession]);

  const signIn = useCallback(
    async (email: string, password: string, code?: string): Promise<SignInResult> => {
      try {
        const res = await apiRequest<LoginResponse>('/auth/login', {
          method: 'POST',
          skipAuthHandler: true,
          body: {
            email: email.trim(),
            password,
            device_name: deviceName(),
            ...(code ? { code: code.trim() } : {}),
          },
        });
        await setToken(res.token);
        setTokenState(res.token);
        setUser(res.user);
        setContext(res.context);
        setPoliciesRequired(res.policies_required);
        setStatus('signedIn');
        return { ok: true };
      } catch (e) {
        const error = e instanceof ApiError ? e : new ApiError(0, 'Unexpected error.');
        return { ok: false, needsTwoFactor: error.twoFactor, error };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    if (token) {
      try {
        await apiRequest('/auth/logout', { method: 'POST', token, skipAuthHandler: true });
      } catch {
        // Token may already be invalid or server unreachable; sign out locally regardless.
      }
    }
    await resetSession();
  }, [token, resetSession]);

  const refresh = useCallback(async () => {
    if (!token) return;
    const me = await apiRequest<MeResponse>('/auth/me', { token });
    setUser(me.user);
    setContext(me.context);
  }, [token]);

  const value = useMemo(
    () => ({ status, user, context, policiesRequired, signIn, signOut, refresh }),
    [status, user, context, policiesRequired, signIn, signOut, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
