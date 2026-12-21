import * as Haptics from 'expo-haptics';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { type ReactNode, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { c, motion, r } from '@/ui/theme';

const light = () => { if (Platform.OS === 'ios') Haptics.selectionAsync(); };

/** Round control over the camera: Liquid Glass on iOS 26+, translucent wine elsewhere. */
export function GlassCircle({ children, label, onPress, size = 48, active }: { children: ReactNode; label: string; onPress: () => void; size?: number; active?: boolean }) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  const dim: ViewStyle = { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' };
  const glass = Platform.OS === 'ios' && isLiquidGlassAvailable();
  return (
    <Animated.View style={a}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} hitSlop={6}
        onPressIn={() => { sc.set(withSpring(0.9, motion.spring)); }} onPressOut={() => { sc.set(withSpring(1, motion.spring)); }}
        onPress={() => { light(); onPress(); }}>
        {glass
          ? <GlassView glassEffectStyle="regular" isInteractive style={dim}>{children}</GlassView>
          : <View style={[dim, { backgroundColor: 'rgba(30,18,20,0.5)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.28)' }]}>{children}</View>}
      </Pressable>
    </Animated.View>
  );
}

/** The shutter springs down on press and answers with a firmer haptic. */
export function Shutter({ onPress, disabled, label }: { onPress: () => void; disabled?: boolean; label: string }) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ scale: 1.05 - (sc.value - 0.9) * 0.5 }] }));
  return (
    <Animated.View style={[a, { opacity: disabled ? 0.5 : 1 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
        onPressIn={() => { sc.set(withSpring(0.9, motion.spring)); }} onPressOut={() => { sc.set(withSpring(1, motion.spring)); }}
        onPress={() => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onPress(); }}
        style={st.shutter}>
        <Animated.View style={[st.shutterIn, inner]} />
      </Pressable>
    </Animated.View>
  );
}

/** Four soft corner brackets that quietly breathe, to frame the shelf. */
export function CornerBrackets({ style }: { style?: ViewStyle }) {
  const reduced = useReducedMotion();
  const o = useSharedValue(0.85);
  useEffect(() => {
    if (reduced) { o.set(0.85); return; }
    o.set(withRepeat(withSequence(withTiming(0.4, { duration: 1600 }), withTiming(0.95, { duration: 1600 })), -1));
    return () => cancelAnimation(o);
  }, [reduced, o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  const corner = (pos: ViewStyle, radius: ViewStyle, widths: ViewStyle) => <View style={[st.corner, pos, radius, widths]} />;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style, a]}>
      {corner({ top: 0, start: 0 }, { borderTopStartRadius: 18 }, { borderTopWidth: 3, borderStartWidth: 3 })}
      {corner({ top: 0, end: 0 }, { borderTopEndRadius: 18 }, { borderTopWidth: 3, borderEndWidth: 3 })}
      {corner({ bottom: 0, start: 0 }, { borderBottomStartRadius: 18 }, { borderBottomWidth: 3, borderStartWidth: 3 })}
      {corner({ bottom: 0, end: 0 }, { borderBottomEndRadius: 18 }, { borderBottomWidth: 3, borderEndWidth: 3 })}
    </Animated.View>
  );
}
const st = StyleSheet.create({
  shutter: { width: 84, height: 84, borderRadius: r.pill, borderWidth: 4, borderColor: c.white, alignItems: 'center', justifyContent: 'center' },
  shutterIn: { width: 64, height: 64, borderRadius: r.pill, backgroundColor: c.pink },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: 'rgba(255,255,255,0.9)' },
});
