import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image as ImageIcon, Keyboard, Sparkles, X, Zap } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Alert, Linking, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { detectIngredients, Offline, ServerRefusal } from '@/lib/ai';
import type { Ingredient } from '@/lib/data';
import { monthKey } from '@/lib/data';
import { useStore } from '@/lib/store';
import { CornerBrackets, GlassCircle, Shutter } from '@/ui/camera-bits';
import { Button, Row, Txt } from '@/ui/kit';
import { c, fixed, motion, r, s, shadow } from '@/ui/theme';

const FRIDGE = require('@/assets/textures/fridge.jpg');
const PANTRY = require('@/assets/photos/pantry.jpg');
type Phase = 'live' | 'looking' | 'found';

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Used when the server could not say where things are: each label gets a stable slot, same fridge, same layout. Two columns, four rows. */
function layout(names: string[]) {
  const seed = names.join('|');
  const slots = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => hash(`${seed}${a}`) - hash(`${seed}${b}`));
  return names.map((name, i) => {
    const slot = slots[i % 8];
    const col = slot % 2, row = Math.floor(slot / 2);
    const left = 4 + (hash(`${name}x`) % 7);
    const right = 54 + (hash(`${name}x`) % 3);
    return { x: col === 0 ? left : right, y: 17 + row * 13 + (col === 1 ? 4 : 0) + (hash(`${name}y`) % 5) };
  });
}
/** Puts each label on its food. The photo fills the screen and is cropped at the sides, so positions are worked out on the enlarged photo, then nudged down until no two labels touch. */
function onFood(items: Ingredient[], photo: { w: number; h: number }, W: number, H: number) {
  const scale = Math.max(W / photo.w, H / photo.h);
  const offX = (photo.w * scale - W) / 2, offY = (photo.h * scale - H) / 2;
  const top = H * 0.14, bottom = H * 0.8;
  const placed: { x: number; y: number; w: number }[] = [];
  const spots = items.map((it, i) => ({ i, box: it.box!, w: Math.min(W * 0.4, 46 + it.name.length * 9.5) })).sort((a, b) => a.box[0] - b.box[0]);
  const out: { x: number; y: number }[] = [];
  for (const { i, box, w } of spots) {
    const cx = ((box[1] + box[3]) / 2000) * photo.w * scale - offX, cy = ((box[0] + box[2]) / 2000) * photo.h * scale - offY;
    const x = Math.min(W - w - 12, Math.max(12, cx - w / 2));
    let y = Math.min(bottom, Math.max(top, cy - 20));
    for (let n = 0; n < 12 && placed.some((p) => Math.abs(p.y - y) < 46 && x < p.x + p.w + 6 && p.x < x + w + 6); n++) y += 12;
    placed.push({ x, y, w });
    out[i] = { x: (x / W) * 100, y: (y / H) * 100 };
  }
  return out;
}

function PopPill({ label, index, x, y, reduced }: { label: string; index: number; x: number; y: number; reduced: boolean }) {
  const p = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!reduced) p.set(withDelay(250 + index * motion.stagger * 1.3, withSpring(1, { damping: 11, stiffness: 190, mass: 0.8 })));
  }, [index, p, reduced]);
  const a = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 1.6), transform: [{ scale: 0.4 + 0.6 * p.value }, { translateY: (1 - p.value) * 14 }] }));
  return (
    <Animated.View style={[{ position: 'absolute', top: `${y}%`, start: `${x}%`, maxWidth: '40%' }, a]}>
      <View style={st.pill}>
        <View style={st.dot} />
        <Txt v="labelM" color={fixed.inkOnLight} numberOfLines={1} style={{ flexShrink: 1 }}>{label}</Txt>
      </View>
    </Animated.View>
  );
}

/** Soft sweep over the frozen photo while the request runs. */
function Sweep({ reduced }: { reduced: boolean }) {
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    y.set(withRepeat(withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => cancelAnimation(y);
  }, [reduced, y]);
  const a = useAnimatedStyle(() => ({ top: `${18 + y.value * 52}%` }));
  if (reduced) return null;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', start: 28, end: 28, height: 90 }, a]}>
      <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0)']} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

export default function Scan() {
  const { t, i18n } = useTranslation();
  const { set, pro, scansUsed, signOut, refresh } = useStore();
  const reduced = useReducedMotion();
  const typeIt = () => { if (!pro) { router.push('/unlock'); return; } set({ photo: null, ingredients: [], recipes: [] }); router.replace({ pathname: '/cook/fix', params: { from: 'scan' } }); };
  const cam = useRef<CameraView>(null);
  const alive = useRef(true);
  const nav = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [permission, request] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [phase, setPhase] = useState<Phase>('live');
  const [shot, setShot] = useState<string | number | null>(null);
  const [found, setFound] = useState<Ingredient[]>([]);
  const [total, setTotal] = useState(0);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const { width: W, height: H } = useWindowDimensions();
  const web = Platform.OS === 'web';
  const busy = phase !== 'live';
  const working = useRef(false);
  const [reader, setReader] = useState(false);

  useEffect(() => { alive.current = true; return () => { alive.current = false; if (nav.current) clearTimeout(nav.current); }; }, []);

  // iOS ignores accessibilityLiveRegion, so say each phase out loud for VoiceOver.
  useEffect(() => {
    if (phase === 'looking') AccessibilityInfo.announceForAccessibility(t('scan.looking'));
    else if (phase === 'found') AccessibilityInfo.announceForAccessibility(t('scan.found', { count: total }));
  }, [phase, total, t]);

  // Pulse for the "looking" hint.
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (phase === 'looking' && !reduced) pulse.set(withRepeat(withSequence(withTiming(0.55, { duration: 700 }), withTiming(1, { duration: 700 })), -1));
    else { cancelAnimation(pulse); pulse.set(1); }
  }, [phase, reduced, pulse]);
  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  async function analyse(uri: string | null) {
    working.current = true;
    setShot(uri ?? FRIDGE);
    setPhase('looking');
    try {
      const { ingredients, usage } = await detectIngredients(uri, i18n.language);
      // The server's count is the truth when there is one; otherwise count on the phone.
      set({ photo: uri, ingredients, ...(usage ?? { scansUsed: scansUsed + 1 }), month: monthKey() });
      if (!alive.current) return;
      if (!ingredients.length) {
        working.current = false;
        setPhase('live'); setShot(null);
        Alert.alert(t('scan.noneTitle'), t('scan.noneBody'), [{ text: t('scan.type'), onPress: typeIt }, { text: t('results.retry'), style: 'cancel' }]);
        return;
      }
      // Labels go on what the server is sure about and can point to, first; eight is as many as stay readable.
      setFound([...ingredients].sort((a, b) => Number(!!b.box && b.selected) - Number(!!a.box && a.selected)).slice(0, 8));
      setTotal(ingredients.length);
      setPhase('found');
      // A screen-reader user moves on with a button; everyone else sees the labels land first.
      const sr = await AccessibilityInfo.isScreenReaderEnabled().catch(() => false);
      if (!alive.current) return;
      if (sr) { setReader(true); return; }
      const count = Math.min(ingredients.length, 8);
      nav.current = setTimeout(() => router.replace('/cook/pick'), reduced ? 900 : 700 + count * 140 + 700);
    } catch (e) {
      working.current = false;
      if (!alive.current) return;
      setPhase('live'); setShot(null);
      const lapsed = pro && e instanceof ServerRefusal && e.status === 402 && !e.usage?.pro;
      if (lapsed) refresh(); // perhaps only a renewal the server has not heard of: checked with Apple, then one more try
      if (e instanceof ServerRefusal && e.status === 402 && !lapsed) { if (e.usage) set(e.usage); router.replace('/unlock'); }
      else if (e instanceof ServerRefusal && e.status === 401) signOut();
      else Alert.alert(e instanceof Offline ? t('common.offline') : e instanceof ServerRefusal && e.status === 429 ? t('results.limit') : t('common.failed'));
    }
  }
  async function shoot() {
    if (busy || working.current) return;
    working.current = true;
    try {
      const picture = web ? null : await cam.current?.takePictureAsync({ quality: 0.85 });
      if (!web && !picture) throw new Error('no picture');
      await analyse(picture?.uri ?? null);
    } catch {
      working.current = false;
      Alert.alert(t('common.failed'));
    }
  }
  async function pick() {
    if (busy || working.current) return;
    working.current = true;
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (res.canceled) { working.current = false; return; }
      await analyse(res.assets[0].uri);
    } catch {
      working.current = false;
      Alert.alert(t('common.failed'));
    }
  }

  const pills = useMemo(() => {
    const names = found.map((i) => i.name);
    const spots = size && found.every((i) => i.box) ? onFood(found, size, W, H) : layout(names);
    return names.map((label, i) => ({ label, ...spots[i] }));
  }, [found, size, W, H]);

  const needsPermission = !web && permission && !permission.granted;
  // No live camera: a quiet pantry photo with a clear way forward instead of a dead screen.
  if ((web || needsPermission) && phase === 'live') {
    const denied = !web;
    return (
      <View style={{ flex: 1, backgroundColor: c.wine }}>
        <StatusBar style="light" />
        <Image source={PANTRY} style={StyleSheet.absoluteFill} contentFit="cover" />
        <LinearGradient colors={['rgba(26,13,13,0.35)', 'rgba(26,13,13,0.2)', 'rgba(26,13,13,0.9)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={{ flex: 1, padding: s.xl, justifyContent: 'space-between' }}>
          <Row between>
            <GlassCircle label={t('common.close')} onPress={() => router.back()}><X size={22} color={c.white} /></GlassCircle>
          </Row>
          <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', gap: s.lg, paddingBottom: s.lg }}>
            <Txt v="titleL" color={fixed.onPhoto}>{denied ? t('scan.deniedTitle') : t('scan.webTitle')}</Txt>
            <Txt color="rgba(250,243,232,0.86)">{denied ? t('scan.allowBody') : t('scan.webBody')}</Txt>
            <View style={{ gap: s.md, marginTop: s.sm }}>
              {denied
                ? <Button label={permission?.canAskAgain === false ? t('scan.settings') : t('common.continue')} onPress={permission?.canAskAgain === false ? () => { Linking.openSettings().catch(() => {}); } : request} />
                : <Button label={t('scan.sample')} onPress={() => analyse(null)} />}
              <Button kind="light" label={t('scan.photos')} onPress={pick} left={<ImageIcon size={20} color={c.raspberry} />} />
              <Button kind="light" label={t('scan.type')} onPress={typeIt} left={<Keyboard size={20} color={c.raspberry} />} />
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      {shot !== null
        ? <Image source={shot} style={StyleSheet.absoluteFill} contentFit="cover" onLoad={(e) => setSize({ w: e.source.width, h: e.source.height })} />
        : permission?.granted ? <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} /> : null}
      {busy ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: phase === 'looking' ? 'rgba(26,13,13,0.38)' : 'rgba(26,13,13,0.12)' }]} /> : null}
      <LinearGradient pointerEvents="none" colors={['rgba(26,13,13,0.5)', 'rgba(26,13,13,0)']} style={{ position: 'absolute', top: 0, start: 0, end: 0, height: 160 }} />
      <LinearGradient pointerEvents="none" colors={['rgba(26,13,13,0)', 'rgba(26,13,13,0.7)']} style={{ position: 'absolute', bottom: 0, start: 0, end: 0, height: 240 }} />
      {phase === 'live' ? <CornerBrackets style={{ top: '19%', bottom: '31%', start: 28, end: 28 }} /> : null}
      {phase === 'looking' ? <Sweep reduced={reduced} /> : null}
      {phase === 'found' ? <View pointerEvents="none" style={StyleSheet.absoluteFill}>{pills.map((p, i) => <PopPill key={`${p.label}-${i}`} index={i} reduced={reduced} {...p} />)}</View> : null}

      <SafeAreaView style={{ flex: 1, padding: s.xl, justifyContent: 'space-between' }}>
        <Row between>
          <GlassCircle label={t('common.close')} onPress={() => router.back()}><X size={22} color={c.white} /></GlassCircle>
          <Txt v="label" color={c.white} accessibilityRole="header">{t('scan.title')}</Txt>
          {phase === 'live'
            ? <GlassCircle label={t('scan.flash')} active={torch} onPress={() => setTorch((v) => !v)}><Zap size={22} color={torch ? c.butter : c.white} fill={torch ? c.butter : 'none'} /></GlassCircle>
            : <View style={{ width: 48 }} />}
        </Row>
        <View style={[{ alignItems: 'center' }, phase !== 'live' && { marginTop: 'auto', marginBottom: s.lg }]}>
          <Animated.View accessibilityLiveRegion="polite" style={[phase === 'looking' && pulseStyle]}>
            <Row gap={s.sm} style={phase === 'live' ? st.hint : { ...st.hint, ...shadow.lift }}>
              <Sparkles size={16} color={c.white} />
              <Txt v="labelS" color={c.white}>{phase === 'looking' ? t('scan.looking') : phase === 'found' ? t('scan.found', { count: total }) : t('scan.hint')}</Txt>
            </Row>
          </Animated.View>
        </View>
        {reader && phase === 'found' ? (
          <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center' }}><Button label={t('common.continue')} onPress={() => router.replace('/cook/pick')} /></View>
        ) : null}
        <Row between style={{ paddingHorizontal: s.sm, opacity: busy ? 0 : 1 }} >
          <View style={{ width: 64, alignItems: 'center', gap: s.sm }} pointerEvents={busy ? 'none' : 'auto'}>
            <GlassCircle size={52} label={t('scan.photos')} onPress={pick}><ImageIcon size={24} color={c.white} /></GlassCircle>
            <Txt v="labelS" color={c.white} accessibilityElementsHidden importantForAccessibility="no">{t('scan.photos')}</Txt>
          </View>
          <Shutter label={t('scan.shutter')} onPress={shoot} disabled={busy} />
          <View style={{ width: 64, alignItems: 'center', gap: s.sm }} pointerEvents={busy ? 'none' : 'auto'}>
            <GlassCircle size={52} label={t('scan.type')} onPress={typeIt}><Keyboard size={24} color={c.white} /></GlassCircle>
            <Txt v="labelS" color={c.white} accessibilityElementsHidden importantForAccessibility="no" numberOfLines={1} adjustsFontSizeToFit>{t('scan.type')}</Txt>
          </View>
        </Row>
      </SafeAreaView>
    </View>
  );
}
const st = StyleSheet.create({
  hint: { backgroundColor: 'rgba(30,18,20,0.7)', borderRadius: r.pill, paddingVertical: s.sm + 2, paddingHorizontal: s.lg, minHeight: 36 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: 'rgba(255,251,245,0.94)', borderRadius: r.pill, minHeight: 40, paddingHorizontal: s.md + 2, ...shadow.lift },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.herb },
});
