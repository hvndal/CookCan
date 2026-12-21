/**
 * Server-only. Checks who is calling and whether they may spend an AI request.
 * The person's own Supabase token is passed straight to a database function, so the server holds no admin key.
 */
export type Usage = { scansUsed: number; pro: boolean; tier: 'cook' | 'chef' | 'atelier' | null };
type Verdict = { ok: true; usage: Usage | null } | { ok: false; status: number; error: string; usage?: Usage };

export async function spend(request: Request, kind: 'scan' | 'recipes'): Promise<Verdict> {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL, anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    // No accounts configured: only a developer's own machine may run open. A deployed server refuses.
    return process.env.ALLOW_ANONYMOUS === '1' ? { ok: true, usage: null } : { ok: false, status: 503, error: 'Accounts are not configured' };
  }
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return { ok: false, status: 401, error: 'Sign in first' };
  const res = await fetch(`${url}/rest/v1/rpc/consume`, {
    method: 'POST', headers: { 'content-type': 'application/json', apikey: anon, authorization: `Bearer ${token}` },
    body: JSON.stringify({ kind }), signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res) return { ok: false, status: 503, error: 'Accounts are unreachable' };
  if (res.status === 401 || res.status === 403) return { ok: false, status: 401, error: 'Sign in again' };
  if (!res.ok) return { ok: false, status: 502, error: 'Could not check your plan' };
  const v = (await res.json()) as { allowed: boolean; reason?: string; scansUsed: number; pro: boolean; tier: Usage['tier'] };
  const usage = { scansUsed: v.scansUsed, pro: v.pro, tier: v.tier ?? null };
  if (!v.allowed) return { ok: false, status: v.reason === 'free_used' || v.reason === 'quota' ? 402 : 429, error: v.reason === 'free_used' ? 'Free scans used' : v.reason === 'quota' ? 'This month\u2019s scans used' : 'Daily limit reached', usage };
  return { ok: true, usage };
}
