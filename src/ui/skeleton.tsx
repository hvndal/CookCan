import { LinearGradient } from 'expo-linear-gradient';
import { createContext, type ReactNode, use, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type DimensionValue, StyleSheet, useColorScheme, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { c, r, s } from './theme';

/** True once the screen has been up for `min` ms and `ready` (real data) is in, so a skeleton never flashes for a blink. */
export function useSettled(min = 450, ready = true) {
  const [waited, setWaited] = useState(false);
  useEffect(() => { const id = setTimeout(() => setWaited(true), min); return () => clearTimeout(id); }, [min]);
  return waited && ready;
}

const Clock = createContext<SharedValue<number> | null>(null);

/** One shared shimmer clock for every bone inside, so the light sweeps across the whole screen together. */
export function SkeletonGroup({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (calm) return;
    p.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1));
    return () => cancelAnimation(p);
  }, [calm, p]);
  return (
    <Clock value={p}>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={t('common.loading')} style={style}>{children}</View>
    </Clock>
  );
}

export function Bone({ w = '100%', h, radius = 12, style }: { w?: DimensionValue; h: DimensionValue; radius?: number; style?: ViewStyle }) {
  const clock = use(Clock);
  const dark = useColorScheme() === 'dark';
  const [width, setWidth] = useState(240);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(clock ? clock.get() : 0, [0, 1], [-width, width]) }] }));
  const hi = dark ? 'rgba(255,255,255,0.09)' : 'rgba(255,251,240,0.75)';
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width || 240)} style={[{ width: w, height: h, borderRadius: radius, backgroundColor: c.sand, overflow: 'hidden' }, style]}>
      {clock ? (
        <Animated.View style={[StyleSheet.absoluteFill, sweep]}>
          <LinearGradient colors={['rgba(255,255,255,0)', hi, 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const Head = () => (<View style={{ gap: s.sm }}><Bone w="42%" h={18} radius={9} /><Bone w="78%" h={36} radius={12} /></View>);

export function HomeSkeleton() {
  return (
    <SkeletonGroup style={{ gap: s.xxl }}>
      <Bone w={153} h={28} radius={8} />
      <Head />
      <Bone h="auto" radius={32} style={{ aspectRatio: 0.86 }} />
      <View style={{ gap: s.md }}>
        <Bone w="50%" h={22} radius={8} />
        <View style={{ flexDirection: 'row', gap: s.md }}>{[0, 1, 2].map((i) => <Bone key={i} w={150} h={190} radius={24} />)}</View>
      </View>
      <Bone h={64} radius={24} />
    </SkeletonGroup>
  );
}

export function GridSkeleton() {
  const { width } = useWindowDimensions();
  const cell = (Math.min(width, 560) - s.xxl * 2 - s.md) / 2;
  return (
    <SkeletonGroup style={{ gap: s.xl }}>
      <Bone w="46%" h={40} radius={12} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s.md }}>{[0, 1, 2, 3].map((i) => <Bone key={i} w={cell} h={cell / 0.82} radius={r.lg} />)}</View>
    </SkeletonGroup>
  );
}

export function YouSkeleton() {
  return (
    <SkeletonGroup style={{ gap: s.xl }}>
      <Bone w="36%" h={40} radius={12} />
      <Bone h={200} radius={r.lg} />
      <Bone h={120} radius={r.lg} />
      <Bone h={120} radius={r.lg} />
    </SkeletonGroup>
  );
}

export function PickSkeleton() {
  return (
    <SkeletonGroup style={{ gap: s.xl }}>
      <Head />
      {[0, 1].map((g) => (
        <View key={g} style={{ gap: s.md }}>
          <Bone w="30%" h={22} radius={8} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s.md }}>{[0, 1, 2, 3, 4, 5].map((i) => <Bone key={i} w="30%" h={104} radius={20} />)}</View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

/** Result cards while the dishes are being written. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <SkeletonGroup style={{ gap: s.lg }}>
      <Bone h={230} radius={r.lg} />
      {Array.from({ length: rows - 1 }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: s.md, padding: s.md, borderRadius: 24, backgroundColor: c.surface }}>
          <Bone w={92} h={92} radius={16} />
          <View style={{ flex: 1, gap: s.sm, paddingTop: 4 }}><Bone w="80%" h={18} radius={9} /><Bone w="45%" h={14} radius={7} /></View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

export function RecipeSkeleton() {
  return (
    <SkeletonGroup style={{ gap: s.xl }}>
      <Bone h={340} radius={0} />
      <View style={{ paddingHorizontal: s.xxl, gap: s.lg }}>
        <Bone w="82%" h={34} radius={12} />
        <View style={{ flexDirection: 'row', gap: s.md }}>{[0, 1, 2].map((i) => <Bone key={i} w="30%" h={72} radius={20} />)}</View>
        <Bone h={16} radius={8} /><Bone w="90%" h={16} radius={8} /><Bone w="70%" h={16} radius={8} />
      </View>
    </SkeletonGroup>
  );
}
