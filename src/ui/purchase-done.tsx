import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';
import { Check } from 'lucide-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Txt } from './kit';
import { c, f } from './theme';

const SIZE = 132;
const GREEN = '#55633F';
const SPIN_MS = 1000; // the sound is built so its chime lands exactly here

function Dot({ angle, dist, color, size, burst }: { angle: number; dist: number; color: string; size: number; burst: SharedValue<number> }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(burst.get(), [0, 0.15, 1], [0, 1, 0]),
    transform: [{ translateX: Math.cos(angle) * dist * burst.get() }, { translateY: Math.sin(angle) * dist * burst.get() }, { scale: interpolate(burst.get(), [0, 0.3, 1], [0.2, 1, 0.5]) }],
  }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color }, a]} />;
}

/**
 * Purchase confirmation: a ring spins up with a rising whoosh, then pops into a green circle with a chime
 * and a tick, and "Done" settles in underneath. Calls onDone once it has been on screen long enough to read.
 */
export function PurchaseDone({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const player = useAudioPlayer(require('@/assets/sounds/purchase.mp3'));
  const spin = useSharedValue(0);
  const pop = useSharedValue(0);
  const fade = useSharedValue(0);
  const burst = useSharedValue(0);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const dots = useMemo(() => Array.from({ length: 12 }, (_, k) => ({ angle: (k / 12) * Math.PI * 2, dist: 96 + (k % 3) * 18, color: ['#D99A1E', '#F17D95', '#55633F', '#A8324F'][k % 4], size: 8 + (k % 3) * 3 })), []);

  useEffect(() => {
    fade.set(withTiming(1, { duration: 220 }));
    const sound = setTimeout(() => { try { if (Platform.OS !== 'web') { player.volume = 0.9; Promise.resolve(player.play()).catch(() => {}); } } catch {} }, 0);
    const land = calm ? 0 : SPIN_MS;
    if (!calm) spin.set(withTiming(3, { duration: SPIN_MS, easing: Easing.in(Easing.quad) }));
    const a = setTimeout(() => {
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      pop.set(calm ? withTiming(1, { duration: 200 }) : withSpring(1, { damping: 9, stiffness: 170, mass: 0.8 }));
      if (!calm) burst.set(withTiming(1, { duration: 750, easing: Easing.out(Easing.cubic) }));
    }, land);
    const b = setTimeout(() => done.current(), land + 1800);
    return () => { clearTimeout(sound); clearTimeout(a); clearTimeout(b); cancelAnimation(spin); };
  }, [calm, fade, spin, pop, burst, player]);

  const veil = useAnimatedStyle(() => ({ opacity: fade.get() }));
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(pop.get(), [0, 0.5], [1, 0], 'clamp'), transform: [{ rotate: `${spin.get() * 360}deg` }] }));
  const disc = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));
  const tick = useAnimatedStyle(() => ({ opacity: interpolate(pop.get(), [0.35, 0.8], [0, 1], 'clamp'), transform: [{ scale: interpolate(pop.get(), [0, 1], [0.3, 1]) }, { rotate: `${interpolate(pop.get(), [0, 1], [-30, 0])}deg` }] }));
  const word = useAnimatedStyle(() => ({ opacity: interpolate(pop.get(), [0.5, 1], [0, 1], 'clamp'), transform: [{ translateY: interpolate(pop.get(), [0.5, 1], [14, 0], 'clamp') }] }));

  return (
    <Animated.View accessible accessibilityLiveRegion="polite" accessibilityLabel={t('unlock.done')} style={[StyleSheet.absoluteFill, { zIndex: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cream }, veil]}>
      <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
        {dots.map((d, i) => <Dot key={i} {...d} burst={burst} />)}
        <Animated.View style={[{ position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 8, borderColor: c.sand, borderTopColor: c.raspberryFill }, ring]} />
        <Animated.View style={[{ position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }, disc]}>
          <Animated.View style={tick}><Check size={70} color="#FFFFFF" strokeWidth={3.5} /></Animated.View>
        </Animated.View>
      </View>
      <Animated.View style={[{ marginTop: 36 }, word]}>
        <Txt v="titleL" center style={{ fontFamily: f.serif }}>{t('unlock.done')}</Txt>
      </Animated.View>
    </Animated.View>
  );
}
