import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Row, Txt } from './kit';
import { usePress } from './motion';
import { c, fixed, s, shadow } from './theme';

export const RAIL_CARD = { w: 164, h: 216, gap: 12 } as const;

/** Section heading for a rail: serif title with an optional quiet caption beneath. */
export function RailTitle({ title, caption }: { title: string; caption?: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt v="title" accessibilityRole="header">{title}</Txt>
      {caption ? <Txt v="caption" color={c.muted}>{caption}</Txt> : null}
    </View>
  );
}

/** Edge-to-edge horizontal snap carousel inside a padded screen. */
export function Rail({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={RAIL_CARD.w + RAIL_CARD.gap} decelerationRate="fast"
      style={{ marginHorizontal: -s.xxl }} contentContainerStyle={{ paddingHorizontal: s.xxl, paddingVertical: s.md, gap: RAIL_CARD.gap }}>
      {children}
    </ScrollView>
  );
}

/** Tall photo card with a title over a warm gradient. Used for saved dishes and tonight's inspiration. */
export function PhotoCard({ image, title, minutes, label, onPress }: { image: number; title: string; minutes?: string; label?: string; onPress?: () => void }) {
  const p = usePress(0.96);
  // One long word (Mediterranean, Mittelmeerküche) gets a smaller size instead of breaking in the middle.
  const longest = Math.max(...title.split(/\s/).map((w) => w.length));
  return (
    <Animated.View style={[p.style, shadow.card, { width: RAIL_CARD.w, height: RAIL_CARD.h, borderRadius: 26, backgroundColor: c.wine }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label ?? title} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress?.(); }} onPressIn={p.onPressIn} onPressOut={p.onPressOut}
        style={{ flex: 1, borderRadius: 26, overflow: 'hidden' }}>
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
        <LinearGradient colors={['rgba(43,16,22,0)', 'rgba(43,16,22,0.84)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
        <View style={{ position: 'absolute', start: 14, end: 14, bottom: 14, gap: 6 }}>
          <Txt v="title" color={fixed.onPhoto} numberOfLines={longest > 11 ? 1 : 2} adjustsFontSizeToFit minimumFontScale={0.7} style={longest > 11 ? { fontSize: longest > 13 ? 15 : 17, lineHeight: 24 } : undefined}>{title}</Txt>
          {minutes ? <Row gap={5}><Clock size={13} color={fixed.onPhoto} /><Txt v="caption" color={fixed.onPhoto}>{minutes}</Txt></Row> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}
