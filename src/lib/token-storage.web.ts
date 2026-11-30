// expo-secure-store has no web implementation; fall back to localStorage.
// Guarded because storage can be unavailable (SSR, private mode).
const KEY = 'eprime.auth.token';

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export async function getToken(): Promise<string | null> {
  try {
    return storage()?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
}

export async function setToken(token: string): Promise<void> {
  try {
    storage()?.setItem(KEY, token);
  } catch {
    // ignore: session simply won't persist across reloads
  }
}

export async function clearToken(): Promise<void> {
  try {
    storage()?.removeItem(KEY);
  } catch {
    // ignore
  }
}
