import { appleReady, lookUp } from '@/server/apple';
import { asServer, whoIs } from '@/server/auth';

/** POST { transactionId } → { granted, tier, expiresAt }. Checks the subscription with Apple, then records the plan for the signed-in person. */
export async function POST(request: Request) {
  const user = await whoIs(request);
  if (!user) return Response.json({ error: 'Sign in first' }, { status: 401 });
  if (!appleReady() || !process.env.SUPABASE_SECRET_KEY) return Response.json({ error: 'Purchases are not set up on the server' }, { status: 503 });
  const { transactionId } = (await request.json().catch(() => ({}))) as { transactionId?: unknown };
  if (typeof transactionId !== 'string' || !/^\d{1,32}$/.test(transactionId)) return Response.json({ error: 'No transaction' }, { status: 400 });
  try {
    const sub = await lookUp(transactionId);
    if (!sub) return Response.json({ error: 'Apple does not know this purchase' }, { status: 404 });
    const out = await asServer<{ granted: boolean; reason?: string }>('grant_plan', {
      p_user: user, p_bought_by: sub.boughtBy, p_original_transaction_id: sub.originalTransactionId, p_product_id: sub.productId, p_environment: sub.environment, p_expires_at: sub.expiresAt, p_tier: sub.tier,
    });
    if (!out) return Response.json({ error: 'Could not save your plan' }, { status: 502 });
    if (out.reason === 'claimed') return Response.json({ error: 'This subscription belongs to another account' }, { status: 409 });
    return Response.json({ granted: out.granted, tier: sub.tier, expiresAt: sub.expiresAt });
  } catch (e) {
    console.error('subscription', String(e).slice(0, 200));
    return Response.json({ error: 'Apple could not be reached' }, { status: 502 });
  }
}
