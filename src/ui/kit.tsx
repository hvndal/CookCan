import * as Haptics from 'expo-haptics';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Clock, Flame, Heart, Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, Text, type TextProps, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import i18n from '@/i18n';

import { c, f, motion, r, s, shadow } from './theme';

/** Source Serif 4 covers Latin, Cyrillic, Greek and Vietnamese. Other scripts use the system face. */
const serifOk = () => !/^(ar|he|ja|ko|zh|th)/.test(i18n.language ?? 'en');

const width = Math.min(Dimensions.get('window').width, 560);

const tap = () => { if (Platform.OS === 'ios') Haptics.selectionAsync(); };

type Variant = 'body' | 'bodyM' | 'label' | 'labelM' | 'labelS' | 'caption' | 'eyebrow' | 'title' | 'titleL' | 'lead';
export function Txt({ v = 'body', color = c.ink, center, style, ...p }: TextProps & { v?: Variant; color?: string; center?: boolean }) {
  const serif = v === 'title' || v === 'titleL' || v === 'lead';
  const fallback = serif && !serifOk() ? { fontFamily: sys, fontWeight: '700' as const, fontStyle: 'normal' as const } : null;
  return <Text {...p} style={[t[v], { color }, fallback, v === 'eyebrow' && /^ar/.test(i18n.language ?? '') && { letterSpacing: 0 }, center && { textAlign: 'center' }, style]} />;
}
/** Sentence-case serif headline in ink. The optional lead is a quiet italic line above it. */
export function Headline({ lead, poster, color = c.ink, leadColor = c.muted, size = 34, center }: { lead?: string; poster: string; color?: string; leadColor?: string; size?: number; center?: boolean }) {
  const ok = serifOk();
  const cjk = /^(ja|ko|zh)/.test(i18n.language ?? '');
  const longest = Math.max(...poster.split(/\s+/).map(w => [...w].length));
  // Never break a word: shrink until the longest one fits the column.
  const fit = cjk ? Math.min(size * 0.9, (width - 48) / [...poster].length) : Math.min(size, (width - 48) / (longest * 0.56));
  return (
    <View style={{ gap: 6 }}>
      {lead ? <Txt v="lead" color={leadColor} center={center}>{lead}</Txt> : null}
      <Text accessibilityRole="header" style={{ ...(ok ? { fontFamily: f.serif } : { fontFamily: sys, fontWeight: '700' as const }), fontSize: fit, lineHeight: fit * 1.14, letterSpacing: ok ? -0.4 : 0, color, textAlign: center ? 'center' : 'auto' }}>{poster}</Text>
    </View>
  );
}
export function Screen({ children, bg = c.cream, pad = true, style }: { children: ReactNode; bg?: string; pad?: boolean; style?: ViewStyle }) {
  // Content stops growing at 560 pt so wide screens (a folding iPhone opened flat) keep a readable column.
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bg }, style]}>
      <View style={[{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }, pad && { paddingHorizontal: s.xxl }]}>{children}</View>
    </SafeAreaView>
  );
}
type BtnKind = 'primary' | 'light' | 'outline' | 'dark';
export function Button({ label, onPress, kind = 'primary', left, right, disabled }: { label: string; onPress?: () => void; kind?: BtnKind; left?: ReactNode; right?: ReactNode; disabled?: boolean }) {
  const bg = { primary: c.raspberry, light: c.surface, outline: c.surface, dark: '#000000' }[kind];
  const fg = { primary: c.white, light: c.raspberry, outline: c.ink, dark: c.white }[kind];
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { tap(); onPress?.(); }}
      style={({ pressed }) => [st.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, kind === 'primary' && shadow.lift, kind === 'outline' && st.stroke]}>
      {left}
      <Txt v="label" color={fg}>{label}</Txt>
      {right}
    </Pressable>
  );
}
/** Primary action in Liquid Glass (iOS 26+), tinted raspberry; older iOS and web get the solid button. */
export function GlassButton({ label, onPress, right }: { label: string; onPress?: () => void; right?: ReactNode }) {
  if (Platform.OS !== 'ios' || !isLiquidGlassAvailable()) return <Button label={label} onPress={onPress} right={right} />;
  return (
    <Pressable accessibilityRole="button" onPress={() => { tap(); onPress?.(); }}>
      <GlassView glassEffectStyle="regular" tintColor="rgba(168,50,79,0.88)" isInteractive style={{ height: 58, borderRadius: r.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.sm }}>
        <Txt v="label" color={c.white}>{label}</Txt>
        {right}
      </GlassView>
    </Pressable>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => { tap(); onPress?.(); }}
      style={[st.chip, selected ? { backgroundColor: c.raspberry } : st.stroke]}>
      <Txt v="labelM" color={selected ? c.white : c.ink}>{label}</Txt>
    </Pressable>
  );
}
/** Photo card for the cuisine carousel: selected gets a raspberry ring and a check. */
export function CuisineCard({ label, image, selected, onPress }: { label: string; image: number; selected?: boolean; onPress?: () => void }) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={a}>
      <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => { tap(); onPress?.(); }}
        onPressIn={() => { sc.set(withSpring(0.96, motion.spring)); }} onPressOut={() => { sc.set(withSpring(1, motion.spring)); }}
        style={[{ width: 148, height: 196, borderRadius: 26, overflow: 'hidden', borderWidth: 3, borderColor: selected ? c.raspberry : 'transparent' }, selected ? shadow.lift : shadow.card]}>
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={['rgba(43,16,22,0)', 'rgba(43,16,22,0.82)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
        {selected ? <View style={{ position: 'absolute', top: 10, end: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: c.raspberry, alignItems: 'center', justifyContent: 'center' }}><Check size={16} color={c.white} strokeWidth={2.5} /></View> : null}
        <View style={{ position: 'absolute', start: 14, end: 14, bottom: 14 }}><Txt v="title" color={c.cream}>{label}</Txt></View>
      </Pressable>
    </Animated.View>
  );
}
/** iOS-style segmented control. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: string }[]; value: T; onChange: (k: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.sand, borderRadius: 16, padding: 3 }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); onChange(o.key); }}
            style={[{ flex: 1, minHeight: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, on && [{ backgroundColor: c.surface }, shadow.card]]}>
            <Txt v="labelM" color={on ? c.ink : c.muted} style={on ? { fontWeight: '600' } : undefined}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
export function IngredientChip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const Icon = selected ? Check : Plus;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => { tap(); onPress?.(); }}
      style={[st.ing, selected ? { backgroundColor: c.herbTint, borderColor: c.herb } : { backgroundColor: c.surface, borderColor: c.line }]}>
      <Icon size={18} color={selected ? c.herbDeep : c.muted} strokeWidth={1.75} />
      <Txt v="labelM" color={selected ? c.herbDeep : c.ink}>{label}</Txt>
    </Pressable>
  );
}
export function IconBtn({ children, onPress, label, glass }: { children: ReactNode; onPress?: () => void; label: string; glass?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => { tap(); onPress?.(); }}
      style={[st.iconBtn, glass ? { backgroundColor: 'rgba(43,16,22,0.38)' } : st.stroke]}>
      {children}
    </Pressable>
  );
}
export function Tag({ label, tone = 'blush' }: { label: string; tone?: 'blush' | 'herb' }) {
  return (
    <View style={[st.tag, { backgroundColor: tone === 'herb' ? c.herbTint : c.blush }]}>
      <Txt v="labelS" color={tone === 'herb' ? c.herbDeep : c.raspberry}>{label}</Txt>
    </View>
  );
}
export function Row({ children, gap = s.sm, wrap, between, style }: { children: ReactNode; gap?: number; wrap?: boolean; between?: boolean; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, wrap && { flexWrap: 'wrap' }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}
type CardProps = { title: string; minutes: number; kcal: number; image: number; note: string; ready: boolean; saved?: boolean; onPress?: () => void; onSave?: () => void; hero?: boolean };
/** Photo-led recipe card. The first result is a tall hero; the rest are 4:3. Presses spring in, hearts sit in glass on the photo. */
export function RecipeCard({ title, minutes, kcal, image, note, ready, saved, onPress, onSave, hero }: CardProps) {
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[a, shadow.card, { borderRadius: 28, backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="button" onPress={onPress} onPressIn={() => { sc.set(withSpring(0.975, motion.spring)); }} onPressOut={() => { sc.set(withSpring(1, motion.spring)); }} style={{ borderRadius: 28, overflow: 'hidden' }}>
        <View style={{ aspectRatio: hero ? 0.95 : 1.45 }}>
          <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={['rgba(43,30,32,0)', hero ? 'rgba(43,16,22,0.78)' : 'rgba(43,16,22,0)']} locations={[0.45, 1]} style={StyleSheet.absoluteFill} />
          <Pressable accessibilityRole="button" accessibilityLabel="Save" hitSlop={10} onPress={() => { tap(); onSave?.(); }}
            style={{ position: 'absolute', top: 14, end: 14, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.88)' }}>
            <Heart size={21} color={saved ? c.raspberry : c.ink} fill={saved ? c.raspberry : 'none'} strokeWidth={1.75} />
          </Pressable>
          {hero ? (
            <View style={{ position: 'absolute', start: 20, end: 20, bottom: 20, gap: s.sm }}>
              <Txt v="titleL" color={c.cream}>{title}</Txt>
              <Row gap={s.md}>
                <Row gap={5}><Clock size={15} color={c.cream} /><Txt v="caption" color={c.cream}>{minutes} min</Txt></Row>
                <Row gap={5}><Flame size={15} color={c.cream} /><Txt v="caption" color={c.cream}>{kcal} kcal</Txt></Row>
              </Row>
            </View>
          ) : null}
        </View>
        {!hero ? (
          <View style={{ padding: s.lg, gap: s.sm }}>
            <Txt v="title">{title}</Txt>
            <Row gap={s.md}>
              <Row gap={5}><Clock size={14} color={c.muted} /><Txt v="caption" color={c.muted}>{minutes} min</Txt></Row>
              <Row gap={5}><Flame size={14} color={c.muted} /><Txt v="caption" color={c.muted}>{kcal} kcal</Txt></Row>
            </Row>
          </View>
        ) : null}
        <View style={{ paddingHorizontal: s.lg, paddingBottom: s.lg, paddingTop: hero ? s.lg : 0 }}>
          <View style={[st.tag, { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: ready ? c.herbTint : c.blush }]}>
            {ready ? <Check size={14} color={c.herbDeep} /> : <Plus size={14} color={c.raspberry} />}
            <Txt v="labelS" color={ready ? c.herbDeep : c.raspberry}>{note}</Txt>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const sys = Platform.select({ ios: 'System', default: undefined });
const t = StyleSheet.create({
  body: { fontFamily: sys, fontSize: 17, lineHeight: 24 },
  bodyM: { fontFamily: sys, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: sys, fontSize: 17, lineHeight: 22, fontWeight: '600' },
  labelM: { fontFamily: sys, fontSize: 15, lineHeight: 20, fontWeight: '500' },
  labelS: { fontFamily: sys, fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontFamily: sys, fontSize: 13, lineHeight: 18 },
  eyebrow: { fontFamily: sys, fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontFamily: f.serif, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  titleL: { fontFamily: f.serif, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  lead: { fontFamily: f.serifItalic, fontSize: 17, lineHeight: 24 },
});
const st = StyleSheet.create({
  stroke: { borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, backgroundColor: c.surface },
  btn: { height: 56, borderRadius: r.pill, paddingHorizontal: s.xxl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.sm },
  chip: { minHeight: 44, borderRadius: r.pill, paddingHorizontal: s.lg, justifyContent: 'center' },
  ing: { minHeight: 44, borderRadius: r.pill, borderWidth: 1, paddingStart: s.md, paddingEnd: s.lg, flexDirection: 'row', alignItems: 'center', gap: s.sm },
  iconBtn: { width: 44, height: 44, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center' },
  tag: { borderRadius: r.pill, paddingHorizontal: 12, paddingVertical: 4 },
  card: { borderRadius: r.lg, padding: s.md, flexDirection: 'row', gap: s.md, alignItems: 'flex-start' },
  tile: { width: 92, height: 92, borderRadius: r.md },
});
