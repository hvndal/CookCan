import { Minus, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';

import { AVOIDS, CUISINE_PHOTOS, CUISINES, DIETS, TIMES } from '@/lib/data';
import { useStore } from '@/lib/store';

import { Chip, CuisineCard, IconBtn, Row, Segmented, Txt } from './kit';
import { c, f, s, shadow } from './theme';

/** The controls for someone's usual cook. Onboarding shows them one step at a time, Preferences shows them all, and Mood reuses the stepper. */
export function DietChips({ none }: { none?: boolean }) {
  const { t } = useTranslation();
  const { diets, set } = useStore();
  return (
    <Row wrap gap={s.sm + 2}>
      {none ? <Chip label={t('onb.anything')} selected={!diets.length} onPress={() => set({ diets: [] })} /> : null}
      {DIETS.map((k) => <Chip key={k} label={t(`diet.${k}`)} selected={diets.includes(k)} onPress={() => set({ diets: diets.includes(k) ? diets.filter((x) => x !== k) : [...diets, k] })} />)}
    </Row>
  );
}
export function AvoidChips({ none }: { none?: boolean }) {
  const { t } = useTranslation();
  const { avoid, set } = useStore();
  return (
    <Row wrap gap={s.sm + 2}>
      {none ? <Chip label={t('onb.nothing')} selected={!avoid.length} onPress={() => set({ avoid: [] })} /> : null}
      {AVOIDS.map((k) => <Chip key={k} label={t(`avoid.${k}`)} selected={avoid.includes(k)} onPress={() => set({ avoid: avoid.includes(k) ? avoid.filter((x) => x !== k) : [...avoid, k] })} />)}
    </Row>
  );
}
export function CuisineRail({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { cuisine, set } = useStore();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={compact ? 134 : 160} decelerationRate="fast" style={{ marginHorizontal: -s.xxl }} contentContainerStyle={{ paddingHorizontal: s.xxl, paddingVertical: s.sm, gap: 12 }}>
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
