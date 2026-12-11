// Thin client for the eVaahan API (NestJS). In development Vite proxies /api to http://localhost:3000.
// For a deployed build set VITE_API_URL (for example https://api.example.com/api) and add this site to CORS_ORIGINS on the server.
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api';
const TOKEN_KEY = 'evaahan:token';

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string | null) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ } },
};

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

/** Set by the store: called when the server says the session is no longer valid. */
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (f: () => void) => { onUnauthorized = f; };

const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

type Opts = { body?: unknown; idempotent?: boolean; auth?: boolean };

export async function api<T = any>(method: 'GET' | 'POST' | 'PATCH', path: string, opts: Opts = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  const t = tokenStore.get();
  if (t && opts.auth !== false) headers.Authorization = `Bearer ${t}`;
  if (opts.idempotent) headers['Idempotency-Key'] = newKey();
  let res: Response;
  try {
    res = await fetch(BASE + path, { method, headers, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined });
  } catch {
    throw new ApiError('Cannot reach the eVaahan server. Check that the API is running.', 0);
  }
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
  if (!res.ok) {
    if (res.status === 401 && opts.auth !== false && t) onUnauthorized();
    const m = data?.message;
    throw new ApiError(Array.isArray(m) ? m.join(' ') : m || `Something went wrong (${res.status}).`, res.status);
  }
  return data as T;
}

export const get = <T = any>(path: string) => api<T>('GET', path);
export const post = <T = any>(path: string, body?: unknown, idempotent = false) => api<T>('POST', path, { body: body ?? {}, idempotent });
export const patch = <T = any>(path: string, body: unknown) => api<T>('PATCH', path, { body });
