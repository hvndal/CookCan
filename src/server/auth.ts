/**
 * Server-only. Checks who is calling and whether they may spend an AI request.
 * The person's own sign-in token goes straight to a database function; the secret key is used only for
 * the two things a phone must never do itself: give a scan back, and record a plan Apple has confirmed.
 */
export type Usage = { scansUsed: number; pro: boolean; tier: 'cook' | 'chef' | 'atelier' | null };
type Verdict = { ok: true; usage: Usage | null; refund: () => Promise<Usage | null> } | { ok: false; status: number; error: string; usage?: Usage };

const env = () => ({ url: process.env.EXPO_PUBLIC_SUPABASE_URL, anon: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY, secret: process.env.SUPABASE_SECRET_KEY });
export const accountsOn = () => !!env().url && !!env().anon;
const bearer = (request: Request) => request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || null;

/** Calls a database function that only the server may use. Null when no secret key is set or the call failed. */
export async function asServer<T>(fn: string, body: unknown): Promise<T | null> {
  const { url, secret } = env();
  if (!url || !secret) return null;
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    // New sb_secret_ keys travel in apikey alone; the older service_role key is a JWT and is also expected as a bearer.
    method: 'POST', headers: { 'content-type': 'application/json', apikey: secret, ...(secret.startsWith('eyJ') ? { authorization: `Bearer ${secret}` } : {}) },
    body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) { console.error('database', fn, res?.status); return null; }
  return (res.status === 204 ? ({} as T) : await res.json().catch(() => ({}))) as T;
}

/** The signed-in person's id, checked with the account service rather than read from the token. */
export async function whoIs(request: Request): Promise<string | null> {
  const { url, anon } = env(), token = bearer(request);
  if (!url || !anon || !token) return null;
  const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  return res?.ok ? ((await res.json()) as { id?: string }).id ?? null : null;
}

export async function spend(request: Request, kind: 'scan' | 'recipes'): Promise<Verdict> {
  const { url, anon } = env();
  if (!url || !anon) {
    // No accounts configured: only a developer's own machine may run open. A deployed server refuses.
    return process.env.ALLOW_ANONYMOUS === '1' ? { ok: true, usage: null, refund: async () => null } : { ok: false, status: 503, error: 'Accounts are not configured' };
  }
  const token = bearer(request);
  if (!token) return { ok: false, status: 401, error: 'Sign in first' };
  const res = await fetch(`${url}/rest/v1/rpc/consume`, {
    method: 'POST', headers: { 'content-type': 'application/json', apikey: anon, authorization: `Bearer ${token}` },
    body: JSON.stringify({ kind }), signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res) return { ok: false, status: 503, error: 'Accounts are unreachable' };
  if (res.status === 401 || res.status === 403) return { ok: false, status: 401, error: 'Sign in again' };
  if (!res.ok) return { ok: false, status: 502, error: 'Could not check your plan' };
  const v = (await res.json()) as { allowed: boolean; reason?: string; scansUsed: number; pro: boolean; tier: Usage['tier'] };
  const usage: Usage = { scansUsed: v.scansUsed, pro: v.pro, tier: v.tier ?? null };
  if (!v.allowed) return { ok: false, status: v.reason === 'free_used' || v.reason === 'quota' ? 402 : 429, error: v.reason === 'free_used' ? 'Free scans used' : v.reason === 'quota' ? 'This month\u2019s scans used' : 'Daily limit reached', usage };
  const refund = async () => {
    if (kind !== 'scan') return null;
    const id = await whoIs(request);
    return id && (await asServer('refund_scan', { p_user: id })) ? { ...usage, scansUsed: Math.max(0, usage.scansUsed - 1) } : null;
  };
  return { ok: true, usage, refund };
}
