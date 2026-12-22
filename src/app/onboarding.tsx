import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowRight, Check, ChevronLeft, Clock, Leaf, type LucideIcon, ShieldCheck, Users, UtensilsCrossed } from 'lucide-react-native';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, ZoomIn } from 'react-native-reanimated';

import { useStore } from '@/lib/store';
import { Demo } from '@/ui/demo';
import { GlassButton, Headline, IconBtn, Row, Screen, Txt } from '@/ui/kit';
import { AvoidChips, CuisineRail, DietChips, PeopleStepper, TimePicker } from '@/ui/usual';
import { c, motion, r, s, shadow } from '@/ui/theme';

const STEPS = 5;

/** First run: what the app does, then three quick questions that shape every recipe, then the account. Every question can be skipped. */
export default function Onboarding() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const { height } = useWindowDimensions();
  const { diets, avoid, cuisine, servings, time, set } = useStore();
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const onPhase = useCallback((n: number) => setPhase(n), []);
  const small = height < 700;
  const bar = useSharedValue(1 / STEPS);
  useEffect(() => { bar.set(calm ? (step + 1) / STEPS : withSpring((step + 1) / STEPS, motion.spring)); }, [step, calm, bar]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.min(1, bar.get()) * 100}%` }));
  const go = (to: number) => {
    if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
    if (to < 0) return router.back();
    if (to >= STEPS) { set({ onboarded: true }); return router.push('/sign-in'); }
    setStep(to);
    AccessibilityInfo.announceForAccessibility(t('onb.step', { n: to + 1, total: STEPS }));
  };
  const enter = (i: number) => (calm ? undefined : FadeInDown.delay(i * motion.stagger).duration(motion.base));
  const block = (i: number, children: ReactNode) => <Animated.View entering={enter(i)}>{children}</Animated.View>;
  const names = (list: string[], group: 'diet' | 'avoid', none: string) => (list.length ? list.map((k) => t(`${group}.${k}`)).join(', ') : t(none));
  const line = (Icon: LucideIcon, text: string, i: number) => (
    <Animated.View key={i} entering={calm ? undefined : FadeInDown.delay(250 + i * 130).duration(motion.base)}>
      <Row gap={s.md} style={{ minHeight: 52 }}>
        <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: c.herbTint, alignItems: 'center', justifyContent: 'center' }}><Icon size={20} color={c.herbDeep} strokeWidth={1.75} /></View>
        <Txt style={{ flex: 1 }}>{text}</Txt>
      </Row>
    </Animated.View>
  );

  const pages: ReactNode[] = [
    <View key="how" style={{ flex: 1, gap: s.xl }}>
      <Demo height={Math.round(height * (small ? 0.38 : 0.43))} onPhase={onPhase} />
      {block(0, <Headline lead={t('onb.howLead')} poster={t('onb.howPoster')} size={small ? 32 : 38} />)}
      <View style={{ gap: s.md }}>
        {(['how1', 'how2', 'how3'] as const).map((k, i) => {
          const on = calm || phase === i;
          return (
            <Row key={k} gap={s.md} style={{ minHeight: 34 }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.raspberryFill : c.sand }}><Txt v="labelS" color={on ? c.white : c.muted}>{i + 1}</Txt></View>
              <Txt style={{ flex: 1, fontWeight: on ? '600' : '400' }} color={on ? c.ink : c.muted}>{t(`onb.${k}`)}</Txt>
            </Row>
          );
        })}
      </View>
    </View>,
    <View key="diet" style={{ gap: s.xxl }}>
      {block(0, <View style={{ gap: s.sm }}><Headline lead={t('onb.dietLead')} poster={t('onb.dietPoster')} size={38} /><Txt color={c.muted}>{t('onb.dietBody')}</Txt></View>)}
      {block(1, <DietChips none />)}
    </View>,
    <View key="avoid" style={{ gap: s.xxl }}>
      {block(0, <View style={{ gap: s.sm }}><Headline lead={t('onb.avoidLead')} poster={t('onb.avoidPoster')} size={38} /><Txt color={c.muted}>{t('onb.avoidBody')}</Txt></View>)}
      {block(1, <AvoidChips none />)}
    </View>,
    <View key="usual" style={{ gap: s.xxl }}>
      {block(0, <Headline lead={t('onb.usualLead')} poster={t('onb.usualPoster')} size={38} />)}
      {block(1, <View style={{ gap: s.sm }}><Txt v="eyebrow" color={c.muted}>{t('mood.cuisine')}</Txt><CuisineRail compact={small} /></View>)}
      {block(2, <PeopleStepper />)}
      {block(3, <View style={{ gap: s.md }}><Txt v="eyebrow" color={c.muted}>{t('mood.time')}</Txt><TimePicker /></View>)}
    </View>,
    <View key="ready" style={{ flex: 1, justifyContent: 'center', gap: s.xxl }}>
      <Animated.View entering={calm ? undefined : ZoomIn.springify().damping(13)} style={[shadow.card, { alignSelf: 'center', width: 116, height: 116, borderRadius: 58, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }]}>
        <Image source={require('@/assets/brand/mark.png')} style={{ width: 84, height: 84 }} contentFit="contain" accessible={false} />
        <View style={{ position: 'absolute', end: -2, bottom: -2, width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: c.cream, backgroundColor: '#55633F', alignItems: 'center', justifyContent: 'center' }}><Check size={19} color="#FFFFFF" strokeWidth={3} /></View>
      </Animated.View>
      {block(1, <View style={{ gap: s.sm }}><Headline center lead={t('onb.readyLead')} poster={t('onb.readyPoster')} size={38} /><Txt center color={c.muted}>{t('onb.readyBody')}</Txt></View>)}
      <View style={[shadow.card, { backgroundColor: c.surface, borderRadius: r.lg, paddingHorizontal: s.lg, paddingVertical: s.sm }]}>
        {line(Leaf, names(diets, 'diet', 'onb.anything'), 0)}
        {line(ShieldCheck, names(avoid, 'avoid', 'onb.nothing'), 1)}
        {line(UtensilsCrossed, t(`cuisine.${cuisine}`), 2)}
        {line(Users, `${t('onb.people')}: ${servings}`, 3)}
        {line(Clock, time === 'any' ? t('mood.any') : t('mood.min', { n: time }), 4)}
      </View>
    </View>,
  ];

  return (
    <Screen pad={false}>
      <Row between gap={s.lg} style={{ paddingHorizontal: s.xxl, minHeight: 52 }}>
        <IconBtn label={t('common.back')} onPress={() => go(step - 1)}><ChevronLeft size={22} color={c.ink} /></IconBtn>
        <View accessible accessibilityRole="progressbar" accessibilityLabel={t('onb.step', { n: step + 1, total: STEPS })} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: c.sand, overflow: 'hidden' }}>
          <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: c.raspberryFill }, fill]} />
        </View>
        {step < STEPS - 1 ? (
          <Pressable accessibilityRole="button" onPress={() => go(STEPS - 1)} hitSlop={8} style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}><Txt v="labelM" color={c.muted}>{t('onb.skip')}</Txt></Pressable>
        ) : <View style={{ width: 44 }} />}
      </Row>
      <ScrollView key={step} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, padding: s.xxl, paddingTop: s.lg }}>{pages[step]}</ScrollView>
      <Animated.View entering={calm ? undefined : FadeIn.delay(200)} style={{ paddingHorizontal: s.xxl, paddingTop: s.md, paddingBottom: s.lg }}>
        <GlassButton label={t(step === STEPS - 1 ? 'onb.readyCta' : 'common.continue')} right={<ArrowRight size={20} color={c.white} />} onPress={() => go(step + 1)} />
      </Animated.View>
    </Screen>
  );
}
