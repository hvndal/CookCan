import * as Haptics from 'expo-haptics';
import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView } from 'react-native';
import Animated from 'react-native-reanimated';

import { AVOIDS, CUISINE_PHOTOS, CUISINES, DIETS, flipDiet, TIMES } from '@/lib/data';
import { useStore } from '@/lib/store';

import { Chip, CuisineCard, IconBtn, Row, Segmented, Txt } from './kit';
import { usePress } from './motion';
import { c, f, s, shadow } from './theme';

/** The controls for someone's usual cook. Onboarding shows them one step at a time, Preferences shows them all, and Mood reuses the stepper. */
const DIET_ART: Record<string, string> = { none: '🍽️', keto: '🥑', carnivore: '🥩', pescatarian: '🐟', paleo: '🍖', lowSodium: '🧂', kosher: '✡️', vegetarian: '🥕', vegan: '🌱', glutenFree: '🌾', dairyFree: '🥛', highProtein: '🍗', lowCarb: '🥦', halal: '🌙' };
const AVOID_ART: Record<string, string> = { none: '👍', nuts: '🥜', eggs: '🥚', fish: '🐟', shellfish: '🦐', soy: '🫘', sesame: '🥯', pork: '🥓', alcohol: '🍷' };

/** A picture tile, two to a row: easier to scan than a cloud of chips, and big enough to hit with a wet thumb. `struck` marks things being left out. */
function Tile({ art, label, on, struck, onPress }: { art: string; label: string; on: boolean; struck?: boolean; onPress: () => void }) {
  const p = usePress(0.96);
  return (
    <Animated.View style={[p.style, on ? shadow.card : shadow.soft, { width: '47.8%', borderRadius: 22, backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {}); onPress(); }} onPressIn={p.onPressIn} onPressOut={p.onPressOut}
        style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, minHeight: 72, paddingVertical: s.md, paddingHorizontal: s.md, borderRadius: 22, borderWidth: 2, borderColor: on ? c.raspberry : 'transparent', backgroundColor: on ? c.blush : 'transparent' }}>
        <Txt allowFontScaling={false} style={{ fontSize: 28, lineHeight: 36, opacity: on && struck ? 0.45 : 1 }}>{art}</Txt>
        <Txt v="labelM" style={{ flex: 1, fontWeight: on ? '600' : '500', textDecorationLine: on && struck ? 'line-through' : 'none' }}>{label}</Txt>
      </Pressable>
    </Animated.View>
  );
}
const flip = (list: string[], k: string) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
export function DietTiles() {
  const { t } = useTranslation();
  const { diets, set } = useStore();
  return (
    <Row wrap gap={12} style={{ justifyContent: 'space-between' }}>
      <Tile art={DIET_ART.none} label={t('onb.anything')} on={!diets.length} onPress={() => set({ diets: [] })} />
      {DIETS.map((k) => <Tile key={k} art={DIET_ART[k]} label={t(`diet.${k}`)} on={diets.includes(k)} onPress={() => set({ diets: flipDiet(diets, k) })} />)}
    </Row>
  );
}
export function AvoidTiles() {
  const { t } = useTranslation();
  const { avoid, set } = useStore();
  return (
    <Row wrap gap={12} style={{ justifyContent: 'space-between' }}>
      <Tile art={AVOID_ART.none} label={t('onb.nothing')} on={!avoid.length} onPress={() => set({ avoid: [] })} />
      {AVOIDS.map((k) => <Tile key={k} art={AVOID_ART[k]} label={t(`avoid.${k}`)} on={avoid.includes(k)} struck onPress={() => set({ avoid: flip(avoid, k) })} />)}
    </Row>
  );
}
/** The compact version for the Mood screen, where diet is one choice among several. */
export function DietChips() {
  const { t } = useTranslation();
  const { diets, set } = useStore();
  return <Row wrap gap={s.sm + 2}>{DIETS.map((k) => <Chip key={k} label={t(`diet.${k}`)} selected={diets.includes(k)} onPress={() => set({ diets: flipDiet(diets, k) })} />)}</Row>;
}
export function CuisineRail({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { cuisine, set } = useStore();
  // Opens with the current choice in view, a little of the one before it showing.
  const [start] = useState(() => ({ x: Math.max(0, CUISINES.indexOf(cuisine as (typeof CUISINES)[number]) * (compact ? 134 : 160) - 40), y: 0 }));
  return (
    <ScrollView horizontal contentOffset={start} showsHorizontalScrollIndicator={false} snapToInterval={compact ? 134 : 160} decelerationRate="fast" style={{ marginHorizontal: -s.xxl }} contentContainerStyle={{ paddingHorizontal: s.xxl, paddingVertical: s.sm, gap: 12 }}>
      {CUISINES.map((k) => <CuisineCard key={k} label={t(`cuisine.${k}`)} image={CUISINE_PHOTOS[k]} compact={compact} selected={cuisine === k} onPress={() => set({ cuisine: k })} />)}
    </ScrollView>
  );
}
export function TimePicker() {
  const { t } = useTranslation();
  const { time, set } = useStore();
  return <Segmented value={time} onChange={(k) => set({ time: k })} options={TIMES.map((k) => ({ key: k, label: k === 'any' ? t('mood.any') : t('mood.min', { n: k }) }))} />;
}
/** A number with minus and plus, 1 to 8. */
export function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const { t } = useTranslation();
  const step = (d: number) => onChange(Math.min(8, Math.max(1, value + d)));
  return (
    <Row between gap={s.md} style={{ ...shadow.card, backgroundColor: c.surface, borderRadius: 24, paddingVertical: s.md, paddingStart: s.lg, paddingEnd: s.md, minHeight: 68 }}>
      <Txt v="label" style={{ flex: 1 }}>{label}</Txt>
      <Row gap={s.sm}>
        <IconBtn label={t('onb.fewer')} onPress={() => step(-1)}><Minus size={20} color={value === 1 ? c.line : c.raspberry} /></IconBtn>
        <Txt accessibilityLiveRegion="polite" center style={{ fontFamily: f.serif, fontSize: 26, lineHeight: 32, minWidth: 32 }}>{value}</Txt>
        <IconBtn label={t('onb.more')} onPress={() => step(1)}><Plus size={20} color={value === 8 ? c.line : c.raspberry} /></IconBtn>
      </Row>
    </Row>
  );
}
export function PeopleStepper() {
  const { t } = useTranslation();
  const { servings, set } = useStore();
  return <Stepper label={t('onb.people')} value={servings} onChange={(n) => set({ servings: n })} />;
}
