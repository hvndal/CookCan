import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bookmark, Check, Globe, Keyboard, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { buy, loadPrices, type Price, type Prices, restore } from '@/lib/billing';
import { monthKey, PLAN_ORDER, type PlanKey, type TierKey, TIER_ORDER, TIERS } from '@/lib/data';
import { useStore } from '@/lib/store';
import { GlassButton, Headline, Row, Segmented, Tag, Txt } from '@/ui/kit';
import { useErase } from '@/ui/erase';
import { PurchaseDone } from '@/ui/purchase-done';
import { Bone, SkeletonGroup } from '@/ui/skeleton';
import { c, fixed, motion, r, s, shadow } from '@/ui/theme';

const PLAN_NAME: Record<PlanKey, string> = { yearly: 'unlock.planYearly', sixMonth: 'unlock.planSixMonth', monthly: 'unlock.planMonthly' };
const PLAN_BILLED: Record<PlanKey, string> = { yearly: 'unlock.billedYearly', sixMonth: 'unlock.billedSixMonth', monthly: 'unlock.billedMonthly' };
const PLAN_CTA: Record<PlanKey, string> = { yearly: 'unlock.ctaYearly', sixMonth: 'unlock.ctaSixMonth', monthly: 'unlock.ctaMonthly2' };

function TierCard({ tier, plan, price, on, mine, onPress }: { tier: TierKey; plan: PlanKey; price: Price; on: boolean; mine: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const save = price.save;
  const scans = TIERS[tier].scans;
  const name = TIERS[tier].name;
  const amount = scans === null ? `${t('unlock.unlimitedScans')}*` : t('unlock.scansMonth', { n: scans });
  const perMonth = t('unlock.perMonth', { price: price.perMonth });
  return (
    <Animated.View style={[anim, shadow.card, { borderRadius: r.lg }]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${name}, ${amount}, ${plan === 'monthly' ? perMonth : `${t(PLAN_BILLED[plan], { price: price.price })}, ${perMonth}`}${save ? `, ${t('unlock.save', { percent: save })}` : ''}`}
        onPressIn={() => { if (!reduce) scale.set(withSpring(0.98, motion.spring)); }}
        onPressOut={() => { if (!reduce) scale.set(withSpring(1, motion.spring)); }}
        onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync(); onPress(); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, minHeight: 76, backgroundColor: c.surface, borderRadius: r.lg, paddingVertical: s.lg, paddingHorizontal: s.lg, borderWidth: 2, borderColor: on ? c.raspberry : 'transparent' }}>
        <View style={{ width: 26, height: 26, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.raspberryFill : c.sand }}>
          {on ? <Check size={16} color={c.white} strokeWidth={3} /> : null}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Row wrap gap={s.sm} style={{ alignItems: 'center' }}>
            <Txt v="label">{name}</Txt>
            {mine ? <Tag tone="herb" label={t('unlock.current')} /> : tier === 'chef' ? <Tag label={t('unlock.popular')} /> : null}
          </Row>
          <Txt v="bodyM">{amount}</Txt>
          {plan === 'monthly' ? null : <Txt v="caption" color={c.muted}>{perMonth}</Txt>}
        </View>
        {/* Apple wants the amount that is really charged to be the biggest price on the page. */}
        <View style={{ alignItems: 'flex-end', flexShrink: 0, maxWidth: '40%' }}>
          <Txt v="title" numberOfLines={1} adjustsFontSizeToFit>{price.price}</Txt>
          <Txt v="caption" color={c.muted}>{t(PLAN_NAME[plan])}</Txt>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Unlock() {
  const { t } = useTranslation();
  const { set, pro, scansUsed, tier: mine, canScan, refresh, signOut } = useStore();
  const erase = useErase();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const short = winH < 700;
  const heroH = (short ? 190 : Math.min(300, Math.round(winH * 0.3))) + insets.top * 0.3;
  const [plan, setPlan] = useState<PlanKey>('yearly');
  const [tier, setTier] = useState<TierKey>(mine === 'cook' ? 'chef' : mine ?? 'chef');
  /** Opened by someone without a plan: there is no way past it but a plan, signing out or deleting the account. */
  const [wall] = useState(!pro);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  /** undefined while loading, null when the App Store has nothing to offer. */
  const [prices, setPrices] = useState<Prices | null | undefined>(undefined);
  useEffect(() => { let live = true; loadPrices().then((x) => { if (live) setPrices(x); }); return () => { live = false; }; }, []);
  // A subscriber on a new iPhone, or one whose plan has just renewed: look again, and let them in as soon as the plan is found.
  useEffect(() => { if (wall) refresh(); }, [wall, refresh]);
  const leave = () => (wall ? router.replace('/') : router.back());
  useEffect(() => { if (wall && pro && !done && !busy) router.replace('/'); }, [wall, pro, done, busy]);
  const save = prices ? Math.min(...TIER_ORDER.map((k) => prices[k][plan].save)) : 0;
  const trouble = () => Alert.alert(t('unlock.notYetTitle'), t('unlock.notYetBody'));
  const purchase = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (!prices) { const again = await loadPrices(); setPrices(again); if (!again) trouble(); return; }
      let out = await buy(tier, plan);
      // A development build without the App Store opens the plan locally, so the flow can be tried. A release build never does.
      if (__DEV__ && out === 'unavailable') out = 'done';
      // The server has already confirmed it with Apple, so the app opens at once.
      if (out === 'done') { setDone(true); set({ pro: true, tier, scansUsed: pro ? scansUsed : 0, month: monthKey() }); refresh(); }
      else if (out === 'pending') Alert.alert(t('unlock.pendingTitle'), t('unlock.pendingBody'));
      else if (out === 'claimed') Alert.alert(t('unlock.claimed'));
      else if (out === 'unavailable') trouble();
    } finally { setBusy(false); }
  };
  const bringBack = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const out = await restore();
      if (out === 'done') { await refresh(); Alert.alert(t('unlock.restored')); leave(); }
      else if (out === 'none') Alert.alert(t('unlock.nothing'));
      else if (out === 'claimed') Alert.alert(t('unlock.claimed'));
      else trouble();
    } finally { setBusy(false); }
  };
  const benefit = (Icon: typeof Globe, label: string) => (
    <Row gap={s.md} style={{ alignItems: 'center' }}>
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: c.blush, alignItems: 'center', justifyContent: 'center' }}><Icon size={20} color={c.raspberry} strokeWidth={1.75} /></View>
      <Txt v="bodyM" style={{ flex: 1 }}>{label}</Txt>
    </Row>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      {done ? <PurchaseDone onDone={leave} /> : null}
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: s.xl }}>
          <View style={{ height: heroH, borderBottomLeftRadius: r.xl, borderBottomRightRadius: r.xl, overflow: 'hidden', backgroundColor: c.wine }}>
            <Image source={require('@/assets/photos/pantry.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} accessibilityIgnoresInvertColors />
            <LinearGradient colors={['rgba(94,18,41,0.55)', 'rgba(94,18,41,0.15)', 'rgba(60,10,26,0.88)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
            {wall ? null : <Pressable accessibilityRole="button" accessibilityLabel={t('unlock.close')} hitSlop={8} onPress={() => router.back()}
              style={{ position: 'absolute', top: Math.max(insets.top, 12) + 4, end: s.lg, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.2)' }}>
              <X size={22} color={fixed.onPhoto} />
            </Pressable>}
            <Image source={require('@/assets/brand/logo-lockup-trim.png')} accessibilityLabel="CookCan" style={{ position: 'absolute', top: Math.max(insets.top, 12) + 8, start: s.xxl, width: 84, height: 52 }} contentFit="contain" />
            <View style={{ position: 'absolute', start: s.xxl, end: s.xxl, bottom: short ? s.lg : s.xxl }}>
              <Headline lead={t(pro && !canScan ? 'unlock.leadQuota' : 'unlock.chooseLead')} leadColor="rgba(250,243,232,0.82)" poster={t(pro && !canScan ? 'unlock.poster' : 'unlock.choose')} color={fixed.onPhoto} />
            </View>
          </View>
          <View style={{ paddingHorizontal: s.xxl, paddingTop: s.lg, gap: s.xl }}>
            <View style={{ gap: s.sm }}>
              <Segmented options={PLAN_ORDER.map((k) => ({ key: k, label: t(PLAN_NAME[k]) }))} value={plan} onChange={setPlan} />
              {save > 0 ? <View style={{ alignItems: 'center' }}><Tag tone="herb" label={t('unlock.save', { percent: save })} /></View> : null}
            </View>
            <View accessibilityRole="radiogroup" accessibilityLabel={t('unlock.plans')} style={{ gap: s.md }}>
              {prices ? TIER_ORDER.map((k) => <TierCard key={k} tier={k} plan={plan} price={prices[k][plan]} on={tier === k} mine={mine === k} onPress={() => setTier(k)} />)
                : <SkeletonGroup style={{ gap: s.md }}>{TIER_ORDER.map((k) => <Bone key={k} h={104} radius={r.lg} />)}</SkeletonGroup>}
            </View>
            <Txt v="caption" color={c.muted}>{t('unlock.fairUse')}</Txt>
            <Txt v="bodyM" color={c.muted}>{t('unlock.body')}</Txt>
            <View style={{ gap: s.md }}>{benefit(Keyboard, t('unlock.b1'))}{benefit(Globe, t('unlock.b2'))}{benefit(Bookmark, t('unlock.b3'))}</View>
            <View style={{ gap: s.xs }}>
          <Txt v="caption" color={c.muted} center>{t('unlock.disclosure')}</Txt>
          <Row gap={s.xs} wrap style={{ justifyContent: 'center' }}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('unlock.restore')} onPress={bringBack} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.restore')}</Txt></Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push('/legal/terms')} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.terms')}</Txt></Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push('/legal/privacy')} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.privacy')}</Txt></Pressable>
          </Row>
          {wall ? <Row gap={s.xs} wrap style={{ justifyContent: 'center' }}>
            <Pressable accessibilityRole="button" onPress={signOut} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('you.signOut')}</Txt></Pressable>
            <Pressable accessibilityRole="button" onPress={erase} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('you.delete')}</Txt></Pressable>
          </Row> : null}
            </View>
          </View>
        </ScrollView>
        <View style={{ paddingHorizontal: s.xxl, paddingTop: s.sm, paddingBottom: Math.max(insets.bottom, s.sm), backgroundColor: c.cream }}>
          <GlassButton busy={busy || prices === undefined} label={prices ? t(PLAN_CTA[plan], { price: prices[tier][plan].price }) : prices === null ? t('results.retry') : t('common.loading')} onPress={purchase} />
        </View>
      </View>
    </View>
  );
}
