/**
 * Server-only. Asks Apple whether a subscription is live, over the App Store Server API.
 * The answer comes from Apple over HTTPS, so nothing the phone says about a purchase is ever taken on trust.
 * Needs an In-App Purchase key from App Store Connect: APPLE_IAP_KEY_ID, APPLE_IAP_ISSUER_ID, APPLE_IAP_PRIVATE_KEY.
 */
const BUNDLE = 'com.cookcan.app';
const HOSTS = ['https://api.storekit.apple.com', 'https://api.storekit-sandbox.apple.com'];

const b64url = (data: string | ArrayBuffer) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export const appleReady = () => !!process.env.APPLE_IAP_KEY_ID && !!process.env.APPLE_IAP_ISSUER_ID && !!process.env.APPLE_IAP_PRIVATE_KEY;

async function token() {
  const pem = (process.env.APPLE_IAP_PRIVATE_KEY ?? '').replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (ch) => ch.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const head = `${b64url(JSON.stringify({ alg: 'ES256', kid: process.env.APPLE_IAP_KEY_ID, typ: 'JWT' }))}.${b64url(JSON.stringify({ iss: process.env.APPLE_IAP_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1', bid: BUNDLE }))}`;
  return `${head}.${b64url(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head)))}`;
}

export type Tier = 'cook' | 'chef' | 'atelier';
export type Subscription = { originalTransactionId: string; productId: string; tier: Tier; expiresAt: string; environment: string; boughtBy: string | null };
type Transaction = { originalTransactionId: string; productId: string; expiresDate?: number; bundleId: string; environment: string; appAccountToken?: string; revocationDate?: number };

const read = (jws: string) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(jws.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0)))) as Transaction;

/** The newest state of the subscription a transaction belongs to; null when Apple does not know it. Throws when Apple cannot be reached. */
export async function lookUp(transactionId: string): Promise<Subscription | null> {
  const auth = `Bearer ${await token()}`;
  // TestFlight and App Review buy in the sandbox, so an id unknown to production is looked up there too.
  for (const host of HOSTS) {
    const res = await fetch(`${host}/inApps/v1/subscriptions/${transactionId}`, { headers: { authorization: auth }, signal: AbortSignal.timeout(10_000) });
    if (res.status === 404 || res.status === 400) continue;
    if (!res.ok) throw new Error(`Apple answered ${res.status}`);
    const body = (await res.json()) as { data?: { lastTransactions?: { status: number; signedTransactionInfo: string }[] }[] };
    const live = (body.data ?? []).flatMap((g) => g.lastTransactions ?? []).map((x) => ({ status: x.status, tx: read(x.signedTransactionInfo) }))
      .filter((x) => x.tx.bundleId === BUNDLE)
      .sort((a, b) => (b.tx.expiresDate ?? 0) - (a.tx.expiresDate ?? 0))[0];
    const tier = live?.tx.productId.match(/^cookcan\.(cook|chef|atelier)\./)?.[1] as Tier | undefined;
    if (!live || !tier) return null;
    const revoked = live.status === 5 || !!live.tx.revocationDate;
    // 4 = grace period: Apple is still retrying the card, so keep the plan open for a few days and check again.
    const ends = revoked ? 0 : live.status === 4 ? Math.max(live.tx.expiresDate ?? 0, Date.now() + 3 * 864e5) : live.tx.expiresDate ?? 0;
    return { originalTransactionId: live.tx.originalTransactionId, productId: live.tx.productId, tier, expiresAt: new Date(ends).toISOString(), environment: live.tx.environment, boughtBy: live.tx.appAccountToken ?? null };
  }
  return null;
}
