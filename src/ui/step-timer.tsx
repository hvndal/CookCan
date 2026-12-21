import * as Haptics from 'expo-haptics';
import { Timer } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { Txt } from '@/ui/kit';
import { c, fixed, motion, r, s } from '@/ui/theme';

const NUM = '\\d+(?:[.,]\\d+)?';
const RANGE = `${NUM}(?:\\s*(?:-|–|to)\\s*${NUM})?`;
// Duration units for the languages the app ships in. Word units must not run into more letters; CJK units can (no spaces in those scripts).
const WORD_UNITS = 'hours?|hrs?|hr|heures?|heure|stunden?|stunde|std|uur|uren|ore|ora|horas?|hora|timmar|timme|timer|minutes?|mins?|minuten|minuti|minuto|minutos?|minuut|minuter|minutter|seconds?|secs?|secondes?|seconden|secondi|secondo|sekunden?|sekunde|sekunder|sek|segundos?|segundo|часов|часа|час|минут[аыу]?|мин|секунд[аыу]?|сек';
const CJK_UNITS = '時間|小时|小時|分鐘|分钟|分|秒钟|秒鐘|秒|시간|분|초';
const TIME = `${RANGE}\\s*(?:(?:${WORD_UNITS})(?!\\p{L})|(?:${CJK_UNITS}))`;
const QTY = `${NUM}(?:\\s*(?:-|–)\\s*${NUM})?\\s*(?:°\\s?[CF]|(?:kg|g|ml|cl|l|cm|mm|tbsp|tsp|tablespoons?|teaspoons?|cups?|oz|lbs?|pounds?|cloves?|pieces?|slices?)(?![A-Za-z])|%)`;

export type Seg = { text: string; kind: 'plain' | 'qty' | 'time'; seconds?: number };

function toSeconds(text: string): number {
  const m = /^(\d+(?:[.,]\d+)?)/.exec(text.trim());
  if (!m) return 0;
  const n = parseFloat(m[1].replace(',', '.'));
  const unit = text.trim().replace(new RegExp(`^${RANGE}\\s*`, 'iu'), '').toLowerCase();
  const hour = /^(h|std|stund|uur|ore$|ora$|hor|heur|timm|timer|час|時間|小时|小時|시간)/.test(unit);
  const sec = !hour && /^(s|sec|sek|seg|сек|秒|초)/.test(unit);
  return Math.round(n * (hour ? 3600 : sec ? 1 : 60));
}

/** Splits a method step into plain text, quantities (200 g, 2 tbsp, 180°C) and durations (10 min, 1 hour). */
export function splitStep(step: string): Seg[] {
  const re = new RegExp(`(${TIME})|(${QTY})`, 'giu');
  const out: Seg[] = [];
  let last = 0;
  for (let m = re.exec(step); m; m = re.exec(step)) {
    if (m[0].length === 0) { re.lastIndex++; continue; }
    if (m.index > last) out.push({ text: step.slice(last, m.index), kind: 'plain' });
    if (m[1]) out.push({ text: m[0], kind: 'time', seconds: toSeconds(m[0]) });
    else out.push({ text: m[0], kind: 'qty' });
    last = m.index + m[0].length;
  }
  if (last < step.length) out.push({ text: step.slice(last), kind: 'plain' });
  return out;
}

export function clock(total: number): string {
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), sec = total % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(sec)}` : `${m}:${two(sec)}`;
}

/** Double success buzz. Returns the follow-up timeout so the caller can cancel it. */
const buzz = (): ReturnType<typeof setTimeout> | undefined => {
  if (Platform.OS === 'web') return undefined;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  return setTimeout(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }, 650);
};

/** Tap to count down a duration found in a step. Uses a wall-clock end time, so it stays right if the app is backgrounded. */
export function TimerChip({ seconds, label }: { seconds: number; label: string }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const [done, setDone] = useState(false);
  const buzzId = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));

  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l <= 0) { clearInterval(id); setEndAt(null); setDone(true); buzzId.current = buzz(); AccessibilityInfo.announceForAccessibility(t('cook.timerDone')); if (!reduced) sc.set(withSequence(withSpring(1.12, motion.spring), withSpring(1, motion.spring))); }
    }, 250);
    return () => clearInterval(id);
  }, [endAt, reduced, sc, t]);
  useEffect(() => () => clearTimeout(buzzId.current), []);

  const running = endAt !== null;
  function press() {
    if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {});
    clearTimeout(buzzId.current);
    if (running || done) { setEndAt(null); setDone(false); setLeft(seconds); return; }
    setLeft(seconds); setEndAt(Date.now() + seconds * 1000);
  }
  const text = done ? t('cook.timesUp') : running ? clock(left) : label;
  const a11y = done ? t('cook.timerDone') : running ? t('cook.timerRunning', { time: clock(left) }) : t('cook.timerStart', { time: label });
  return (
    <Animated.View style={a}>
      <Pressable accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ busy: running }} onPress={press}
        style={[st.chip, running && st.running, done && st.done]}>
        <Timer size={18} color={done ? c.raspberry : fixed.onPhoto} strokeWidth={1.75} />
        <Txt v="label" color={done ? c.raspberry : fixed.onPhoto} style={{ fontVariant: ['tabular-nums'] }}>{text}</Txt>
      </Pressable>
    </Animated.View>
  );
}
const st = StyleSheet.create({
  chip: { minHeight: 48, borderRadius: r.pill, paddingHorizontal: s.xl, flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: 'rgba(250,243,232,0.14)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(250,243,232,0.3)' },
  running: { backgroundColor: 'rgba(250,243,232,0.26)' },
  done: { backgroundColor: c.cream, borderColor: c.cream },
});
