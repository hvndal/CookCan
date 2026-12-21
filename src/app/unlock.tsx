import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bookmark, Check, Globe, Keyboard, X } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, I18nManager, Linking, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LEGAL, monthKey, PERIODS, PLAN_ORDER, type PlanKey, PRICES, productId, type TierKey, TIER_ORDER, TIERS } from '@/lib/data';
import { useStore } from '@/lib/store';
import { GlassButton, Headline, Row, Segmented, Tag, Txt } from '@/ui/kit';
import { PurchaseDone } from '@/ui/purchase-done';
import { c, fixed, motion, r, s, shadow } from '@/ui/theme';

const PLAN_NAME: Record<PlanKey, string> = { yearly: 'unlock.planYearly', sixMonth: 'unlock.planSixMonth', monthly: 'unlock.planMonthly' };
const PLAN_BILLED: Record<PlanKey, string> = { yearly: 'unlock.billedYearly', sixMonth: 'unlock.billedSixMonth', monthly: 'unlock.billedMonthly' };
const PLAN_CTA: Record<PlanKey, string> = { yearly: 'unlock.ctaYearly', sixMonth: 'unlock.ctaSixMonth', monthly: 'unlock.ctaMonthly2' };

function TierCard({ tier, plan, on, onPress }: { tier: TierKey; plan: PlanKey; on: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const price = PRICES[tier][plan];
  const save = 'save' in PERIODS[plan] ? PERIODS[plan].save : undefined;
  const scans = TIERS[tier].scans;
  const name = TIERS[tier].name;
  const amount = scans === null ? t('unlock.unlimitedScans') : t('unlock.scansMonth', { n: scans });
  const perMonth = t('unlock.perMonth', { price: price.perMonth });
  return (
    <Animated.View style={[anim, shadow.card, { borderRadius: r.lg }]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${name}, ${amount}, ${perMonth}${save ? `, ${t('unlock.save', { percent: save })}` : ''}`}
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
            {tier === 'chef' ? <Tag label={t('unlock.popular')} /> : null}
          </Row>
          <Txt v="bodyM">{amount}</Txt>
          <Txt v="caption" color={c.muted}>{t(PLAN_BILLED[plan], { price: price.price })}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end', flexShrink: 1, maxWidth: '36%' }}>
          <Txt v="labelM" style={{ textAlign: I18nManager.isRTL ? 'left' : 'right' }}>{perMonth}</Txt>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Unlock() {
  const { t } = useTranslation();
  const { set, pro } = useStore();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const short = winH < 700;
  const heroH = (short ? 190 : Math.min(300, Math.round(winH * 0.3))) + insets.top * 0.3;
  const [plan, setPlan] = useState<PlanKey>('yearly');
  const [tier, setTier] = useState<TierKey>('chef');
  const [done, setDone] = useState(false);
  // Pro is granted only from a verified StoreKit entitlement (product ids in PRODUCT_IDS), which is not wired yet.
  // Until it is, a release build must never self-grant: only a development build unlocks locally, to test the flow.
  const notYet = () => Alert.alert(t('unlock.notYetTitle'), t('unlock.notYetBody'));
  const buy = () => { void productId(tier, plan); if (__DEV__) { set({ pro: true, tier, scansUsed: 0, month: monthKey() }); setDone(true); } else notYet(); };
  const benefit = (Icon: typeof Globe, label: string) => (
    <Row gap={s.md} style={{ alignItems: 'center' }}>
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: c.blush, alignItems: 'center', justifyContent: 'center' }}><Icon size={20} color={c.raspberry} strokeWidth={1.75} /></View>
      <Txt v="bodyM" style={{ flex: 1 }}>{label}</Txt>
    </Row>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      {done ? <PurchaseDone onDone={() => router.back()} /> : null}
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: s.xl }}>
          <View style={{ height: heroH, borderBottomLeftRadius: r.xl, borderBottomRightRadius: r.xl, overflow: 'hidden', backgroundColor: c.wine }}>
            <Image source={require('@/assets/photos/pantry.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} accessibilityIgnoresInvertColors />
            <LinearGradient colors={['rgba(94,18,41,0.55)', 'rgba(94,18,41,0.15)', 'rgba(60,10,26,0.88)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
            <Pressable accessibilityRole="button" accessibilityLabel={t('unlock.close')} hitSlop={8} onPress={() => router.back()}
              style={{ position: 'absolute', top: Math.max(insets.top, 12) + 4, end: s.lg, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.2)' }}>
              <X size={22} color={fixed.onPhoto} />
            </Pressable>
            <Image source={require('@/assets/brand/logo-lockup-trim.png')} accessibilityLabel="CookCan" style={{ position: 'absolute', top: Math.max(insets.top, 12) + 8, start: s.xxl, width: 84, height: 52 }} contentFit="contain" />
            <View style={{ position: 'absolute', start: s.xxl, end: s.xxl, bottom: short ? s.lg : s.xxl }}>
              <Headline lead={t(pro ? 'unlock.leadQuota' : 'unlock.lead')} leadColor="rgba(250,243,232,0.82)" poster={t('unlock.poster')} color={fixed.onPhoto} />
            </View>
          </View>
          <View style={{ paddingHorizontal: s.xxl, paddingTop: s.lg, gap: s.xl }}>
            <View style={{ gap: s.sm }}>
              <Segmented options={PLAN_ORDER.map((k) => ({ key: k, label: t(PLAN_NAME[k]) }))} value={plan} onChange={setPlan} />
              {'save' in PERIODS[plan] ? <View style={{ alignItems: 'center' }}><Tag tone="herb" label={t('unlock.save', { percent: PERIODS[plan].save })} /></View> : null}
            </View>
            <View accessibilityRole="radiogroup" accessibilityLabel={t('unlock.plans')} style={{ gap: s.md }}>
              {TIER_ORDER.map((k) => <TierCard key={k} tier={k} plan={plan} on={tier === k} onPress={() => setTier(k)} />)}
            </View>
            <Txt v="bodyM" color={c.muted}>{t('unlock.body')}</Txt>
            <View style={{ gap: s.md }}>{benefit(Keyboard, t('unlock.b1'))}{benefit(Globe, t('unlock.b2'))}{benefit(Bookmark, t('unlock.b3'))}</View>
            <View style={{ gap: s.xs }}>
          <Txt v="caption" color={c.muted} center>{t('unlock.disclosure')}</Txt>
          <Row gap={s.xs} wrap style={{ justifyContent: 'center' }}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('unlock.restore')} onPress={() => notYet} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.restore')}</Txt></Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(LEGAL.terms)} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.terms')}</Txt></Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(LEGAL.privacy)} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: s.sm }}><Txt v="labelS" color={c.muted}>{t('unlock.privacy')}</Txt></Pressable>
          </Row>
            </View>
          </View>
        </ScrollView>
        <View style={{ paddingHorizontal: s.xxl, paddingTop: s.sm, paddingBottom: Math.max(insets.bottom, s.sm), backgroundColor: c.cream }}>
          <GlassButton label={t(PLAN_CTA[plan], { price: PRICES[tier][plan].price })} onPress={buy} />
        </View>
      </View>
    </View>
  );
}
