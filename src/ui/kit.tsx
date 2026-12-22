import * as Haptics from 'expo-haptics';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Clock, Flame, Heart, Plus } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { ActivityIndicator, type ColorValue, Dimensions, PixelRatio, Platform, Pressable, StyleSheet, Text, type TextProps, useColorScheme, View, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import i18n from '@/i18n';

import { usePress } from './motion';
import { c, fixed, f, r, s, shadow, type as ty } from './theme';

/** Source Serif 4 covers Latin, Cyrillic, Greek and Vietnamese. Other scripts use the system face. */
const serifOk = () => !/^(ja|ko)/.test(i18n.language ?? 'en');

const width = Math.min(Dimensions.get('window').width, 560);

const tap = () => { if (Platform.OS === 'ios') Haptics.selectionAsync(); };

type Variant = 'body' | 'bodyM' | 'label' | 'labelM' | 'labelS' | 'caption' | 'eyebrow' | 'title' | 'titleL' | 'lead';
export function Txt({ v = 'body', color = c.ink, center, style, ...p }: TextProps & { v?: Variant; color?: ColorValue; center?: boolean }) {
  const serif = v === 'title' || v === 'titleL' || v === 'lead';
  const fallback = serif && !serifOk() ? { fontFamily: sys, fontWeight: '700' as const, fontStyle: 'normal' as const } : null;
  return <Text {...p} style={[t[v], { color }, fallback, center && { textAlign: 'center' }, style]} />;
}
/** Sentence-case serif headline in ink. The optional lead is a quiet italic line above it. */
export function Headline({ lead, poster, color = c.ink, leadColor = c.muted, size = ty.display, center, accessibilityLabel }: { lead?: string; poster: string; color?: ColorValue; leadColor?: ColorValue; size?: number; center?: boolean; accessibilityLabel?: string }) {
  const ok = serifOk();
  const cjk = /^(ja|ko)/.test(i18n.language ?? '');
  const longest = Math.max(...poster.split(/\s+/).map(w => [...w].length));
  // Never break a word: shrink until the longest one fits the column.
  // The Text scales by the user's font size on top of this, so divide that out of the width budget.
  const scale = Math.max(1, PixelRatio.getFontScale());
  const room = cjk ? (width - 48) / [...poster].length : (width - 48) / (longest * 0.56);
  const fitMax = Math.min(cjk ? size * 0.9 : size, room / scale);
  return (
    <View style={{ gap: 6 }}>
      {lead ? <Txt v="lead" color={leadColor} center={center}>{lead}</Txt> : null}
      <Text accessibilityRole="header" accessibilityLabel={accessibilityLabel} style={{ ...(ok ? { fontFamily: f.serif } : { fontFamily: sys, fontWeight: '700' as const }), fontSize: fitMax, lineHeight: fitMax * 1.14, letterSpacing: ok ? -0.4 : 0, color, textAlign: center ? 'center' : 'auto' }}>{poster}</Text>
    </View>
  );
}
export function Screen({ children, bg = c.cream, pad = true, style }: { children: ReactNode; bg?: ColorValue; pad?: boolean; style?: ViewStyle }) {
  // Content stops growing at 560 pt so wide screens (a folding iPhone opened flat) keep a readable column.
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bg }, style]}>
      <View style={[{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }, pad && { paddingHorizontal: s.xxl }]}>{children}</View>
    </SafeAreaView>
  );
}
type BtnKind = 'primary' | 'light' | 'outline' | 'dark';
/** A slow band of light that glides across a primary button every few seconds, so the call to action feels alive. */
function Shine() {
  const calm = useReducedMotion();
  const p = useSharedValue(0);
  const [w, setW] = useState(300);
  useEffect(() => {
    if (calm) return;
    p.set(withDelay(1200, withRepeat(withSequence(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }), withTiming(1, { duration: 3600 }), withTiming(0, { duration: 0 })), -1)));
    return () => cancelAnimation(p);
  }, [calm, p]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.get(), [0, 1], [-w * 0.6, w * 1.2]) }, { skewX: '-20deg' }] }));
  if (calm) return null;
  return (
    <View pointerEvents="none" onLayout={(e) => setW(e.nativeEvent.layout.width || 300)} style={[StyleSheet.absoluteFill, { borderRadius: r.pill, overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, width: 70 }, a]}>
        <LinearGradient colors={['rgba(255,236,170,0)', 'rgba(255,236,170,0.38)', 'rgba(255,236,170,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}
export function Button({ label, onPress, kind = 'primary', left, right, disabled: off, busy, accessibilityLabel }: { label: string; onPress?: () => void; kind?: BtnKind; left?: ReactNode; right?: ReactNode; disabled?: boolean; busy?: boolean; accessibilityLabel?: string }) {
  const disabled = off || busy;
  const p = usePress(0.97);
  const dark = useColorScheme() === 'dark';
  const fg = { primary: c.white, light: c.raspberry, outline: c.ink, dark: c.white }[kind];
  const lift = kind === 'primary' ? shadow.lift : kind === 'dark' ? shadow.soft : shadow.card;
  // Filled buttons get a gentle top-to-bottom gradient and a thin light edge, so they read as a lit, pressable surface.
  const fill: readonly [string, string] | null = kind === 'primary' ? (dark ? ['#D44E78', '#B23A62'] : ['#BF3D61', '#9A2A46']) : kind === 'dark' ? ['#2B2B2E', '#050506'] : null;
  const plain = kind === 'light' ? { backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line } : kind === 'outline' ? { backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.line } : null;
  return (
    <Animated.View style={[p.style, lift, { borderRadius: r.pill, opacity: off ? 0.5 : 1 }, plain]}>
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? (label || undefined)} accessibilityState={{ disabled: !!disabled, busy: !!busy }} disabled={disabled}
        onPress={() => { tap(); onPress?.(); }} onPressIn={p.onPressIn} onPressOut={p.onPressOut} style={st.btn}>
        {fill ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r.pill, overflow: 'hidden' }]}>
            <LinearGradient colors={fill} style={StyleSheet.absoluteFill} />
            <View style={{ position: 'absolute', top: 0, start: 12, end: 12, height: 1, backgroundColor: 'rgba(255,255,255,0.32)' }} />
          </View>
        ) : null}
        {busy ? <ActivityIndicator color={fg} /> : left}
        {label ? <Txt v="label" color={fg}>{label}</Txt> : null}
        {right}
        {kind === 'primary' && !disabled ? <Shine /> : null}
      </Pressable>
    </Animated.View>
  );
}
/** Primary action in Liquid Glass (iOS 26+), tinted raspberry; older iOS and web get the solid button. */
export function GlassButton({ label, onPress, right, busy }: { label: string; onPress?: () => void; right?: ReactNode; busy?: boolean }) {
  if (Platform.OS !== 'ios' || !isLiquidGlassAvailable()) return <Button label={label} onPress={onPress} right={right} busy={busy} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={() => { tap(); onPress?.(); }}>
      <GlassView glassEffectStyle="regular" tintColor="rgba(168,50,79,0.88)" isInteractive style={{ minHeight: 58, paddingVertical: s.sm, paddingHorizontal: s.xxl, borderRadius: r.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.sm }}>
        {busy ? <ActivityIndicator color={c.white} /> : null}
        <Txt v="label" color={c.white} center style={{ flexShrink: 1 }}>{label}</Txt>
        {right}
      </GlassView>
    </Pressable>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const p = usePress(0.95);
  return (
    <Animated.View style={[p.style, { borderRadius: r.pill }, selected ? [{ backgroundColor: c.raspberryFill }, shadow.card] : { backgroundColor: c.sand }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={() => { tap(); onPress?.(); }} onPressIn={p.onPressIn} onPressOut={p.onPressOut} style={st.chip}>
        <Txt v="labelM" color={selected ? c.white : c.ink}>{label}</Txt>
      </Pressable>
    </Animated.View>
  );
}
/** Photo card for the cuisine carousel: selected gets a raspberry ring and a check. */
export function CuisineCard({ label, image, selected, onPress, compact }: { label: string; image: number; selected?: boolean; onPress?: () => void; compact?: boolean }) {
  const p = usePress(0.96);
  return (
    <Animated.View style={p.style}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={() => { tap(); onPress?.(); }}
        onPressIn={p.onPressIn} onPressOut={p.onPressOut}
        style={[{ width: compact ? 122 : 148, height: compact ? 160 : 196, borderRadius: 26, overflow: 'hidden', borderWidth: 3, borderColor: selected ? c.raspberry : 'transparent' }, selected ? shadow.lift : shadow.card]}>
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <LinearGradient colors={['rgba(43,16,22,0)', 'rgba(43,16,22,0.82)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
        {selected ? <View style={{ position: 'absolute', top: 10, end: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: c.raspberryFill, alignItems: 'center', justifyContent: 'center' }}><Check size={16} color={c.white} strokeWidth={2.5} /></View> : null}
        <View style={{ position: 'absolute', start: 10, end: 10, bottom: 14 }}><Txt v="title" color={fixed.onPhoto} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 16, lineHeight: 21 }}>{label}</Txt></View>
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
          <Pressable key={o.key} accessibilityRole="button" accessibilityLabel={o.label} accessibilityState={{ selected: on }} onPress={() => { tap(); onChange(o.key); }}
            style={[{ flex: 1, minHeight: 44, paddingHorizontal: s.xs, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, on && [{ backgroundColor: c.surface }, shadow.card]]}>
            <Txt v="labelM" color={on ? c.ink : c.muted} style={on ? { fontWeight: '600' } : undefined}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
export function IngredientChip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const Icon = selected ? Check : Plus;
  const p = usePress(0.95);
  return (
    <Animated.View style={[p.style, { borderRadius: r.pill }, selected ? { backgroundColor: c.herbTint } : [{ backgroundColor: c.surface }, shadow.soft]]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected }} onPress={() => { tap(); onPress?.(); }} onPressIn={p.onPressIn} onPressOut={p.onPressOut}
        style={[st.ing, selected && { borderColor: c.herb }]}>
        <Icon size={18} color={selected ? c.herbDeep : c.muted} strokeWidth={1.75} />
        <Txt v="labelM" color={selected ? c.herbDeep : c.ink}>{label}</Txt>
      </Pressable>
    </Animated.View>
  );
}
export function IconBtn({ children, onPress, label, glass }: { children: ReactNode; onPress?: () => void; label: string; glass?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => { tap(); onPress?.(); }}
      style={[st.iconBtn, glass ? { backgroundColor: 'rgba(43,16,22,0.38)' } : [{ backgroundColor: c.surface }, shadow.soft]]}>
      {children}
    </Pressable>
  );
}
const TAG = {
  blush: { bg: c.blush, fg: c.raspberry }, herb: { bg: c.herbTint, fg: c.herbDeep },
  sand: { bg: c.sand, fg: c.ink }, butter: { bg: c.butterTint, fg: c.butterDeep },
} as const;
export function Tag({ label, tone = 'blush' }: { label: string; tone?: keyof typeof TAG }) {
  return (
    <View style={[st.tag, { backgroundColor: TAG[tone].bg }]}>
      <Txt v="labelS" color={TAG[tone].fg}>{label}</Txt>
    </View>
  );
}
export function Row({ children, gap = s.sm, wrap, between, style }: { children: ReactNode; gap?: number; wrap?: boolean; between?: boolean; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, wrap && { flexWrap: 'wrap' }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}
type CardProps = { title: string; minutes: number; kcal: number; image: number; note: string; ready: boolean; saved?: boolean; onPress?: () => void; onSave?: () => void; hero?: boolean; meta?: string; matched?: string[]; lacking?: string };
/** Photo-led recipe card. The first result is a tall hero; the rest are 4:3. Presses spring in, hearts sit in glass on the photo. `meta` is an optional quiet line, e.g. how many of your ingredients it uses. */
export function RecipeCard({ title, minutes, kcal, image, note, ready, saved, onPress, onSave, hero, meta, matched, lacking }: CardProps) {
  const p = usePress(0.975);
  const mins = i18n.t('mood.min', { n: minutes });
  const shownMatched = (matched ?? []).slice(0, 4), more = (matched?.length ?? 0) - shownMatched.length;
  const strip = shownMatched.length || lacking ? (
    <Txt v="caption" color={hero ? 'rgba(250,243,232,0.86)' : c.muted} numberOfLines={2}>
      {shownMatched.join(', ')}{more > 0 ? ` +${more}` : ''}{lacking ? <Txt v="caption" color={hero ? fixed.onPhoto : c.ink} style={{ fontWeight: '600' }}>{`${shownMatched.length ? ' · ' : ''}+ ${lacking}`}</Txt> : null}
    </Txt>
  ) : null;
  return (
    <Animated.View style={[p.style, shadow.card, { borderRadius: 28, backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${mins}. ${note}${meta ? `. ${meta}` : ''}${matched?.length ? `. ${matched.join(', ')}` : ''}`} onPress={onPress} onPressIn={p.onPressIn} onPressOut={p.onPressOut} style={{ borderRadius: 28, overflow: 'hidden' }}>
        <View style={{ aspectRatio: hero ? 0.95 : 1.45 }}>
          <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient colors={['rgba(43,30,32,0)', hero ? 'rgba(43,16,22,0.78)' : 'rgba(43,16,22,0)']} locations={[0.45, 1]} style={StyleSheet.absoluteFill} />
          {hero ? (
            <View style={{ position: 'absolute', start: 20, end: 20, bottom: 20, gap: s.sm }}>
              <Txt v="titleL" color={fixed.onPhoto}>{title}</Txt>
              <Row gap={s.md} wrap>
                <Row gap={5}><Clock size={15} color={fixed.onPhoto} /><Txt v="caption" color={fixed.onPhoto}>{mins}</Txt></Row>
                <Row gap={5}><Flame size={15} color={fixed.onPhoto} /><Txt v="caption" color={fixed.onPhoto}>{kcal} kcal</Txt></Row>
              </Row>
              {meta ? <Txt v="caption" color="rgba(250,243,232,0.86)">{meta}</Txt> : null}
              {strip}
            </View>
          ) : null}
        </View>
        {!hero ? (
          <View style={{ padding: s.lg, gap: s.sm }}>
            <Txt v="title">{title}</Txt>
            <Row gap={s.md} wrap>
              <Row gap={5}><Clock size={14} color={c.muted} /><Txt v="caption" color={c.muted}>{mins}</Txt></Row>
              <Row gap={5}><Flame size={14} color={c.muted} /><Txt v="caption" color={c.muted}>{kcal} kcal</Txt></Row>
            </Row>
            {meta ? <Txt v="caption" color={c.muted}>{meta}</Txt> : null}
            {strip}
          </View>
        ) : null}
        <View style={{ paddingHorizontal: s.lg, paddingBottom: s.lg, paddingTop: hero ? s.lg : 0 }}>
          <View style={[st.tag, { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: ready ? c.herbTint : c.blush }]}>
            {ready ? <Check size={14} color={c.herbDeep} /> : <Plus size={14} color={c.raspberry} />}
            <Txt v="labelS" color={ready ? c.herbDeep : c.raspberry} style={{ flexShrink: 1 }}>{note}</Txt>
          </View>
        </View>
      </Pressable>
      {/* A sibling of the card, not a child: VoiceOver skips accessible children of an accessible parent. */}
          <Pressable accessibilityRole="button" accessibilityLabel={i18n.t('common.save')} accessibilityState={{ selected: !!saved }} hitSlop={10} onPress={() => { tap(); onSave?.(); }}
            style={{ position: 'absolute', top: 14, end: 14, zIndex: 2, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.88)' }}>
            <Heart size={21} color={saved ? fixed.raspberryOnLight : fixed.inkOnLight} fill={saved ? fixed.raspberryOnLight : 'none'} strokeWidth={1.75} />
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
  eyebrow: { fontFamily: sys, fontSize: 13, lineHeight: 18, fontWeight: '600' },
  title: { fontFamily: f.serif, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  titleL: { fontFamily: f.serif, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  lead: { fontFamily: f.serifItalic, fontSize: 17, lineHeight: 24 },
});
const st = StyleSheet.create({
  stroke: { borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, backgroundColor: c.surface },
  btn: { minHeight: 56, borderRadius: r.pill, paddingVertical: s.sm, paddingHorizontal: s.xxl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.sm },
  chip: { minHeight: 44, borderRadius: r.pill, paddingHorizontal: s.lg, justifyContent: 'center' },
  ing: { minHeight: 44, borderRadius: r.pill, borderWidth: 1.5, borderColor: 'transparent', paddingStart: s.md, paddingEnd: s.lg, flexDirection: 'row', alignItems: 'center', gap: s.sm },
  iconBtn: { width: 44, height: 44, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center' },
  tag: { borderRadius: r.pill, paddingHorizontal: 12, paddingVertical: 4 },
  card: { borderRadius: r.lg, padding: s.md, flexDirection: 'row', gap: s.md, alignItems: 'flex-start' },
  tile: { width: 92, height: 92, borderRadius: r.md },
});
