import type { ProductSubscriptionIOS, Purchase } from 'expo-iap';
import { Linking, Platform } from 'react-native';

import { deviceLocale } from '@/i18n';

import { post, ServerRefusal } from './ai';
import { MONTHS, type PlanKey, productId, type TierKey, TIER_ORDER, PLAN_ORDER, US_PRICES } from './data';
import { supabase } from './supabase';

/**
 * App Store subscriptions. The phone only starts a purchase and passes Apple's transaction id on; our server asks Apple
 * whether it is real and opens the plan. A payment is marked finished only after that, so an interrupted one is retried at next launch.
 */
type Iap = typeof import('expo-iap');
let mod: Iap | null | undefined;
let link: Promise<boolean> | null = null;
/** The native store, or null where there is none (web, Expo Go). */
async function store(): Promise<Iap | null> {
  if (mod === undefined) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded only on iOS: the native module does not exist elsewhere
    try { mod = Platform.OS === 'ios' ? (require('expo-iap') as Iap) : null; } catch { mod = null; }
  }
  if (!mod) return null;
  link ??= mod.initConnection().then((ok) => !!ok).catch(() => false);
  if (await link) return mod;
  link = null;
  return null;
}

export type Price = { price: string; perMonth: string; save: number };
export type Prices = Record<TierKey, Record<PlanKey, Price>>;
const money = (n: number, currency: string) => {
  try { return new Intl.NumberFormat(deviceLocale, { style: 'currency', currency }).format(n); } catch { return `${n.toFixed(2)} ${currency}`; }
};
function table(at: (t: TierKey, p: PlanKey) => { amount: number; currency: string; label?: string } | null): Prices | null {
  const out = {} as Prices;
  for (const t of TIER_ORDER) for (const p of PLAN_ORDER) {
    const x = at(t, p), month = at(t, 'monthly');
    if (!x || !month) return null;
    // Rounded down, so the saving shown is never more than the real one.
    (out[t] ??= {} as Prices[TierKey])[p] = { price: x.label ?? money(x.amount, x.currency), perMonth: money(x.amount / MONTHS[p], x.currency), save: Math.max(0, Math.floor((1 - x.amount / (month.amount * MONTHS[p])) * 100)) };
  }
  return out;
}
export const samplePrices = () => table((t, p) => ({ amount: US_PRICES[t][p], currency: 'USD' }))!;

/** Live prices in the person's currency. Null when the App Store has nothing to sell yet. */
export async function loadPrices(): Promise<Prices | null> {
  const iap = await store();
  if (!iap) return Platform.OS === 'web' || __DEV__ ? samplePrices() : null;
  const skus = TIER_ORDER.flatMap((t) => PLAN_ORDER.map((p) => productId(t, p)));
  const items = ((await iap.fetchProducts({ skus, type: 'subs' }).catch(() => null)) ?? []) as ProductSubscriptionIOS[];
  return table((t, p) => {
    const x = items.find((i) => i.id === productId(t, p));
    return x?.price ? { amount: x.price, currency: x.currency, label: x.displayPrice } : null;
  }) ?? (__DEV__ ? samplePrices() : null);
}

type Granted = { granted: boolean; tier: TierKey };
const ours = (p: Purchase) => /^cookcan\./.test(p.productId);
const txOf = (p: Purchase) => ('transactionId' in p && p.transactionId ? p.transactionId : p.id);
async function confirm(iap: Iap, p: Purchase): Promise<Granted> {
  const out = await post<Granted>('/api/subscription', { transactionId: txOf(p) });
  await iap.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
  return out;
}

export type Outcome = 'done' | 'cancelled' | 'pending' | 'claimed' | 'unavailable';
export async function buy(tier: TierKey, plan: PlanKey): Promise<Outcome> {
  const iap = await store();
  if (!iap) return 'unavailable';
  // Ties the payment to this account, so nobody else can claim it.
  const user = (await supabase?.auth.getSession())?.data.session?.user.id;
  const sku = productId(tier, plan);
  const paid = await new Promise<Purchase | 'cancelled' | 'pending' | 'unavailable'>((resolve) => {
    const subs = [
      iap.purchaseUpdatedListener((p) => { if (ours(p)) end(p.purchaseState === 'pending' ? 'pending' : p); }),
      iap.purchaseErrorListener((e) => end(e.code === iap.ErrorCode.UserCancelled ? 'cancelled' : e.code === iap.ErrorCode.DeferredPayment ? 'pending' : 'unavailable')),
    ];
    let over = false;
    function end(v: Purchase | 'cancelled' | 'pending' | 'unavailable') { if (over) return; over = true; subs.forEach((x) => x.remove()); resolve(v); }
    iap.requestPurchase({ type: 'subs', request: { apple: { sku, ...(user ? { appAccountToken: user } : {}) } } }).catch((e) => end(e?.code === iap.ErrorCode.UserCancelled ? 'cancelled' : 'unavailable'));
  });
  if (typeof paid === 'string') return paid;
  try { return (await confirm(iap, paid)).granted ? 'done' : 'pending'; }
  catch (e) { return e instanceof ServerRefusal && e.status === 409 ? 'claimed' : 'pending'; }
}

/** The subscription this Apple ID holds now, newest first. */
async function current(iap: Iap) {
  const all = await iap.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true }).catch(() => [] as Purchase[]);
  return all.filter(ours).sort((a, b) => b.transactionDate - a.transactionDate)[0] ?? null;
}
/** Registers a renewal, a plan change or an interrupted purchase the server has not heard of. True when something changed. */
export async function syncPlan(known: TierKey | null): Promise<boolean> {
  const iap = await store();
  const have = iap && (await current(iap));
  if (!iap || !have || (known && have.productId.startsWith(`cookcan.${known}.`))) return false;
  return confirm(iap, have).then((x) => x.granted).catch(() => false);
}
export async function restore(): Promise<'done' | 'none' | 'claimed' | 'unavailable'> {
  const iap = await store();
  if (!iap) return 'unavailable';
  await iap.restorePurchases().catch(() => {});
  const have = await current(iap);
  if (!have) return 'none';
  try { return (await confirm(iap, have)).granted ? 'done' : 'none'; }
  catch (e) { return e instanceof ServerRefusal && e.status === 409 ? 'claimed' : 'unavailable'; }
}
/** Apple's own sheet for cancelling or switching; the App Store page if the sheet cannot open. */
export async function manage() {
  const iap = await store();
  try { if (!iap) throw new Error('no store'); await iap.showManageSubscriptionsIOS(); }
  catch { await Linking.openURL('https://apps.apple.com/account/subscriptions').catch(() => {}); }
}
