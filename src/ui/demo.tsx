import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Clock } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';

import { TEXTURES } from '@/lib/data';

import { Row, Txt } from './kit';
import { c, fixed, r, s, shadow } from './theme';

const SPOTS = [{ k: 'tomatoes', top: '20%', start: '8%' }, { k: 'eggs', top: '36%', start: '54%' }, { k: 'feta', top: '56%', start: '12%' }, { k: 'spinach', top: '70%', start: '50%' }] as const;
const HOLD = [2200, 2600, 3200];

/**
 * The whole idea in eight seconds: a fridge is scanned, ingredients are named, a dish appears. Loops until the person moves on.
 * With Reduce Motion it rests on the named ingredients. `onPhase` lets the screen highlight the matching line of text.
 */
export function Demo({ height, onPhase }: { height: number; onPhase: (n: number) => void }) {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const [phase, setPhase] = useState(calm ? 1 : 0);
  useEffect(() => { onPhase(phase); }, [phase, onPhase]);
  useEffect(() => {
    if (calm) return;
    const id = setTimeout(() => setPhase((p) => (p + 1) % 3), HOLD[phase]);
    return () => clearTimeout(id);
  }, [phase, calm]);
  const y = useSharedValue(0);
  useEffect(() => {
    if (calm) return;
    y.set(withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => cancelAnimation(y);
  }, [calm, y]);
  const sweep = useAnimatedStyle(() => ({ top: `${8 + y.get() * 66}%` }));
  return (
    <View accessible accessibilityLabel={`${t('onb.how1')}. ${t('onb.how2')}. ${t('onb.how3')}.`} style={[shadow.card, { height, borderRadius: 32, backgroundColor: c.wine }]}>
      <View style={{ flex: 1, borderRadius: 32, overflow: 'hidden' }}>
        <Image source={require('@/assets/textures/fridge.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />
        {phase === 0 ? (
          <Animated.View exiting={FadeOut.duration(200)} pointerEvents="none" style={[{ position: 'absolute', start: 0, end: 0, height: 90 }, sweep]}>
            <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0)']} style={StyleSheet.absoluteFill} />
          </Animated.View>
        ) : null}
        {phase === 1 ? SPOTS.map((p, i) => (
          <Animated.View key={p.k} entering={calm ? undefined : ZoomIn.delay(i * 260).springify().damping(13)} exiting={FadeOut.duration(200)} style={{ position: 'absolute', top: p.top, start: p.start, maxWidth: '44%' }}>
            <Row gap={7} style={{ backgroundColor: 'rgba(255,251,245,0.95)', borderRadius: r.pill, minHeight: 38, paddingStart: 8, paddingEnd: 14, ...shadow.lift }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#55633F', alignItems: 'center', justifyContent: 'center' }}><Check size={13} color="#FFFFFF" strokeWidth={3} /></View>
              <Txt v="labelM" color={fixed.inkOnLight} numberOfLines={1} style={{ flexShrink: 1 }}>{t(`demo.${p.k}`)}</Txt>
            </Row>
          </Animated.View>
        )) : null}
        {phase === 2 ? (
          <Animated.View entering={FadeIn.duration(500)} exiting={FadeOut.duration(300)} style={StyleSheet.absoluteFill}>
            <Image source={TEXTURES.tomato} style={StyleSheet.absoluteFill} contentFit="cover" />
            <LinearGradient colors={['rgba(43,16,22,0)', 'rgba(43,16,22,0.86)']} locations={[0.45, 1]} style={StyleSheet.absoluteFill} />
            <View style={{ position: 'absolute', start: s.xl, end: s.xl, bottom: s.xl, gap: s.xs }}>
              <Txt v="titleL" color={fixed.onPhoto}>{t('demo.dish')}</Txt>
              <Row gap={6}><Clock size={15} color={fixed.onPhoto} /><Txt v="caption" color={fixed.onPhoto}>{t('mood.min', { n: 25 })}</Txt></Row>
            </View>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}
