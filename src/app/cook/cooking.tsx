import * as Haptics from 'expo-haptics';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useKeepAwake } from 'expo-keep-awake';
import { Image } from 'expo-image';
import * as StoreReview from 'expo-store-review';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ArrowRight, ChefHat, X } from 'lucide-react-native';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, I18nManager, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { interpolate, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { GlassButton, IconBtn, Row, Txt } from '@/ui/kit';
import { splitStep, TimerChip } from '@/ui/step-timer';
import { c, f, fixed, motion, r, s } from '@/ui/theme';

const WINE_BOTTOM = '#260711';
const SOFT = 'rgba(250,243,232,0.72)';

/** One page of the pager. Neighbours fade and shrink as they slide away. */
function Page({ i, pos, width, active, children }: { i: number; pos: SharedValue<number>; width: number; active: boolean; children: ReactNode }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(pos.value, [i - 1, i, i + 1], [0.18, 1, 0.18], 'clamp'),
    transform: [{ scale: interpolate(pos.value, [i - 1, i, i + 1], [0.93, 1, 0.93], 'clamp') }],
  }));
  return (
    <Animated.View style={[{ width }, a]} accessibilityElementsHidden={!active} importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}>
      {children}
    </Animated.View>
  );
}

function StepPage({ step, num }: { step: string; num: number }) {
  const segs = useMemo(() => splitStep(step), [step]);
  const timers = useMemo(() => {
    const seen = new Set<string>();
    return segs.filter((g) => g.kind === 'time' && g.seconds && !seen.has(`${g.seconds}${g.text}`) && seen.add(`${g.seconds}${g.text}`));
  }, [segs]);
  return (
    <ScrollView contentContainerStyle={st.pageScroll} showsVerticalScrollIndicator={false} bounces={false}>
      <View style={st.pageInner}>
        <Text accessibilityElementsHidden importantForAccessibility="no" style={{ fontFamily: f.serif, fontSize: 88, lineHeight: 96, color: 'rgba(250,243,232,0.38)', marginBottom: s.sm }}>{num}</Text>
        <Txt v="titleL" color={fixed.onPhoto} style={{ fontSize: 29, lineHeight: 40, letterSpacing: -0.2 }}>
          {segs.map((g, k) => g.kind === 'time' ? <Text key={k} style={{ textDecorationLine: 'underline', textDecorationColor: 'rgba(250,243,232,0.55)' }}>{g.text}</Text> : g.text)}
        </Txt>
        {timers.length ? (
          <Row wrap gap={s.md} style={{ marginTop: s.xxl }}>
            {timers.map((g) => <TimerChip key={`${g.seconds}${g.text}`} seconds={g.seconds ?? 0} label={g.text} />)}
          </Row>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Dot({ p, angle, dist, color, size }: { p: SharedValue<number>; angle: number; dist: number; color: string; size: number }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.15, 1], [0, 1, 0]),
    transform: [{ translateX: Math.cos(angle) * dist * p.value }, { translateY: Math.sin(angle) * dist * p.value }, { scale: interpolate(p.value, [0, 0.3, 1], [0.2, 1, 0.6]) }],
  }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color }, a]} />;
}

/** The last page: a spring-in badge, a small burst of confetti and a success haptic. */
function DonePage({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { t } = useTranslation();
  const pop = useSharedValue(reduced ? 1 : 0);
  const burst = useSharedValue(0);
  useEffect(() => {
    if (!active) return;
    if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (reduced) { pop.set(1); return; }
    pop.set(withSpring(1, { damping: 10, stiffness: 160, mass: 0.9 }));
    burst.set(withDelay(120, withTiming(1, { duration: 1100 })));
  }, [active, reduced, pop, burst]);
  const badge = useAnimatedStyle(() => ({ opacity: pop.value, transform: [{ scale: 0.3 + 0.7 * pop.value }] }));
  const dots = useMemo(() => Array.from({ length: 16 }, (_, k) => ({ angle: (k / 16) * Math.PI * 2 + (k % 2) * 0.12, dist: 84 + (k % 3) * 22, color: ['#FCE4E9', '#F3C969', '#FAF3E8', '#F17D95'][k % 4], size: 7 + (k % 3) * 3 })), []);
  return (
    <View style={[st.pageInner, { alignItems: 'center', justifyContent: 'center', flex: 1, gap: s.xl }]}>
      <View style={{ width: 112, height: 112, alignItems: 'center', justifyContent: 'center' }}>
        {!reduced ? dots.map((d, k) => <Dot key={k} p={burst} {...d} />) : null}
        <Animated.View style={[{ width: 104, height: 104, borderRadius: 52, backgroundColor: c.cream, alignItems: 'center', justifyContent: 'center' }, badge]}>
          <ChefHat size={48} color={c.raspberry} strokeWidth={1.5} />
        </Animated.View>
      </View>
      <Txt v="titleL" color={fixed.onPhoto} center accessibilityRole="header" style={{ fontSize: 44, lineHeight: 52 }}>{t('cook.done')}</Txt>
      <Txt color={SOFT} center style={{ maxWidth: 320 }}>{t('cook.doneBody')}</Txt>
    </View>
  );
}

/** Secondary control on the dark page: glass on iOS 26+, a soft cream wash elsewhere. */
function GhostButton({ label, onPress, disabled, icon }: { label: string; onPress: () => void; disabled?: boolean; icon: ReactNode }) {
  const glass = Platform.OS === 'ios' && isLiquidGlassAvailable();
  const body = (
    <>{icon}<Txt v="label" color={fixed.onPhoto}>{label}</Txt></>
  );
  const box = { height: 58, borderRadius: r.pill, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: s.sm };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled}
      onPress={onPress} style={({ pressed }) => ({ opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      {glass
        ? <GlassView glassEffectStyle="regular" isInteractive style={box}>{body}</GlassView>
        : <View style={[box, { backgroundColor: 'rgba(250,243,232,0.14)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(250,243,232,0.3)' }]}>{body}</View>}
    </Pressable>
  );
}

export default function Cooking() {
  useKeepAwake();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allRecipes, cooked, set } = useStore();
  const { width: W } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const rtl = I18nManager.isRTL;
  const dir = rtl ? -1 : 1;
  const x = allRecipes.find((q) => q.id === id);
  const n = x?.steps.length ?? 0;
  const last = n; // index of the "Enjoy!" page
  const pos = useSharedValue(0);
  const startPos = useSharedValue(0);
  const [index, setIndex] = useState(0);

  // VoiceOver keeps focus on the Next/Back button, so say the new step aloud (liveRegion is Android-only).
  // This one effect covers both the buttons and swiping.
  const first = useRef(true);
  const stepText = index < n ? x?.steps[index] : undefined;
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!x) return;
    AccessibilityInfo.announceForAccessibility(index >= n ? t('cook.done') : `${t('cook.step', { n: index + 1, total: n })}. ${stepText ?? ''}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Finishing a dish is the happiest moment in the app, so that is when Apple's rating sheet may appear: after the 2nd and the 10th dish.
  const counted = useRef(false);
  useEffect(() => {
    if (index !== n || !n || counted.current) return;
    counted.current = true;
    set({ cooked: cooked + 1 });
    if (cooked + 1 !== 2 && cooked + 1 !== 10) return;
    const wait = setTimeout(() => { StoreReview.hasAction().then((ok) => (ok ? StoreReview.requestReview() : undefined)).catch(() => {}); }, 2500);
    return () => clearTimeout(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, n]);

  const goTo = (to: number) => {
    const i = Math.max(0, Math.min(last, to));
    if (i === index) return;
    if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
    setIndex(i);
    pos.set(reduced ? i : withSpring(i, motion.spring));
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-14, 14])
    .failOffsetY([-28, 28])
    .onBegin(() => { startPos.value = pos.value; })
    .onUpdate((e) => { pos.value = Math.max(0, Math.min(last, startPos.value - (dir * e.translationX) / W)); })
    .onEnd((e) => {
      const fwd = -dir * e.velocityX;
      let target = Math.round(pos.value);
      if (fwd > 500) target = Math.ceil(startPos.value + 0.01); else if (fwd < -500) target = Math.floor(startPos.value - 0.01);
      target = Math.max(0, Math.min(last, target));
      pos.value = reduced ? target : withSpring(target, motion.spring);
      scheduleOnRN(setIndex, target);
    });

  const fill = useAnimatedStyle(() => ({ width: `${(Math.min(pos.value + 1, Math.max(n, 1)) / Math.max(n, 1)) * 100}%` }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: -dir * pos.value * W }] }));
  if (!x) return <Redirect href="/" />;
  const Fwd = rtl ? ArrowLeft : ArrowRight;
  const Back = rtl ? ArrowRight : ArrowLeft;
  const onDone = index === last;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: WINE_BOTTOM }}>
      <StatusBar style="light" />
      {/* The dish itself, blurred and sunk into wine, so the page keeps its warmth; the scrim holds cream text above 4.5:1. */}
      <Image source={TEXTURES[x.texture]} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={Platform.OS === 'web' ? undefined : 28} accessible={false} />
      <LinearGradient colors={['rgba(74,14,34,0.88)', 'rgba(38,7,17,0.94)']} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, paddingTop: inset.top + s.sm }}>
        <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: s.xl, gap: s.lg }}>
          <Row between>
            <IconBtn glass label={t('cook.exit')} onPress={() => router.back()}><X size={22} color={fixed.onPhoto} /></IconBtn>
            {onDone ? <View /> : <Txt v="labelM" color={SOFT}>{t('cook.step', { n: Math.min(index + 1, n), total: n })}</Txt>}
            <View style={{ width: 44 }} />
          </Row>
          <View style={st.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Animated.View style={[st.fill, fill]} />
          </View>
        </View>

        <GestureDetector gesture={pan}>
          <View style={{ flex: 1, overflow: 'hidden' }}>
            <Animated.View style={[{ flex: 1, flexDirection: 'row', width: (n + 1) * W }, slide]}>
              {x.steps.map((step, i) => <Page key={i} i={i} pos={pos} width={W} active={index === i}><StepPage step={step} num={i + 1} /></Page>)}
              <Page i={last} pos={pos} width={W} active={onDone}><DonePage active={onDone} reduced={reduced} /></Page>
            </Animated.View>
          </View>
        </GestureDetector>

        <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: s.xl, paddingBottom: Math.max(inset.bottom, s.lg), paddingTop: s.md }}>
          {onDone ? (
            <GlassButton label={t('cook.toRecipe')} onPress={() => router.back()} />
          ) : (
            <Row gap={s.md} style={{ alignItems: 'stretch' }}>
              <View style={{ flex: 1 }}><GhostButton label={t('common.back')} icon={<Back size={20} color={fixed.onPhoto} />} disabled={index === 0} onPress={() => goTo(index - 1)} /></View>
              <View style={{ flex: 1.6 }}><GlassButton label={t('cook.next')} right={<Fwd size={20} color={c.white} />} onPress={() => goTo(index + 1)} /></View>
            </Row>
          )}
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

const st = StyleSheet.create({
  track: { height: 5, borderRadius: 3, backgroundColor: 'rgba(250,243,232,0.18)', overflow: 'hidden', flexDirection: 'row' },
  fill: { height: 5, borderRadius: 3, backgroundColor: c.cream },
  pageScroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: s.xxl },
  pageInner: { width: '100%', maxWidth: 560, paddingHorizontal: s.xxl + 4 },
});
