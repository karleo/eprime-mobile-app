const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  twoFactor: boolean;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
    twoFactor = false
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.twoFactor = twoFactor;
  }

  /** status 0 = request never reached the server */
  get isNetwork() {
    return this.status === 0;
  }
}

let onUnauthorized: (() => void) | null = null;

/** Registered by AuthProvider so an expired/revoked token signs the user out. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
  token?: string | null;
  /** Skip the global 401 handler (login/logout themselves). */
  skipAuthHandler?: boolean;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, skipAuthHandler } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api/v1${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, `Can't reach the server. Check your connection and try again.`);
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    // non-JSON body (e.g. HTML error page)
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthHandler) onUnauthorized?.();

    const fieldErrors: Record<string, string> = {};
    if (data?.errors && typeof data.errors === 'object') {
      for (const [field, messages] of Object.entries(data.errors)) {
        if (Array.isArray(messages) && messages.length) fieldErrors[field] = String(messages[0]);
      }
    }
    const message =
      (typeof data?.message === 'string' && data.message) ||
      `Something went wrong (HTTP ${response.status}).`;
    throw new ApiError(response.status, message, fieldErrors, data?.two_factor === true);
  }

  return data as T;
}
