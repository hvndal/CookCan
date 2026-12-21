import { useEffect, useState } from 'react';
import { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { motion } from './theme';

/** Spring press feedback. With Reduce Motion on, nothing scales. */
export function usePress(to = 0.97) {
  const calm = useReducedMotion();
  const sc = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return {
    style,
    onPressIn: () => { if (!calm) sc.set(withSpring(to, motion.spring)); },
    onPressOut: () => { if (!calm) sc.set(withSpring(1, motion.spring)); },
  };
}

/** Staggered entrance for list items; undefined (no animation) when Reduce Motion is on. */
export function useRise() {
  const calm = useReducedMotion();
  return (i: number, base = 0) => (calm ? undefined : FadeInDown.delay(base + Math.min(i, 8) * motion.stagger).duration(motion.base));
}

/** Counts from 0 up to the target with an ease-out; jumps straight to it with Reduce Motion. */
export function useCountUp(target: number, ms = 700) {
  const calm = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (calm || target <= 0) return;
    const t0 = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / ms);
      setN(Math.round(target * (1 - (1 - k) ** 3)));
      if (k >= 1) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [target, ms, calm]);
  return calm || target <= 0 ? target : n;
}
