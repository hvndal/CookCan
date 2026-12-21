import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { I18nManager, ScrollView, useColorScheme, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { CUISINE_PHOTOS, CUISINES, DIETS, TIMES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Button, Chip, CuisineCard, Headline, Screen, Segmented, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { c, fixed, s } from '@/ui/theme';

export default function Mood() {
  const { t } = useTranslation();
  const { cuisine, diets, time, set } = useStore();
  const { height } = useWindowDimensions();
  const compact = height < 700;
  const dark = useColorScheme() === 'dark';
  const fade = dark ? fixed.pageDark : fixed.pageLight;
  const clear = dark ? 'rgba(26,16,18,0)' : 'rgba(252,251,249,0)';
  const rtl = I18nManager.isRTL;
  const toggleDiet = (d: string) => set({ diets: diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d] });
  // 'Italian · Keto, Vegan · 30 min', built from the same labels as the controls above.
  const summary = [t(`cuisine.${cuisine}`), diets.length ? diets.map((d) => t(`diet.${d}`)).join(', ') : null, time === 'any' ? t('mood.any') : t('mood.min', { n: time })].filter(Boolean).join(' · ');
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xxl }} showsVerticalScrollIndicator={false}>
        <Nav step={t('mood.step')} back={t('common.back')} />
        <Headline lead={t('mood.lead')} poster={t('mood.poster')} />
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.cuisine')}</Txt>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={compact ? 134 : 160} decelerationRate="fast" style={{ marginHorizontal: -s.xxl }} contentContainerStyle={{ paddingHorizontal: s.xxl, paddingVertical: s.sm, gap: 12 }}>
            {CUISINES.map((k) => <CuisineCard key={k} label={t(`cuisine.${k}`)} image={CUISINE_PHOTOS[k]} compact={compact} selected={cuisine === k} onPress={() => set({ cuisine: k })} />)}
          </ScrollView>
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.diet')}</Txt>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -s.xxl }} contentContainerStyle={{ paddingHorizontal: s.xxl, paddingVertical: s.sm, gap: s.sm }}>
            {DIETS.map((k) => <Chip key={k} label={t(`diet.${k}`)} selected={diets.includes(k)} onPress={() => toggleDiet(k)} />)}
          </ScrollView>
          {/* Hints that the row scrolls instead of clipping a chip at the edge. */}
          <LinearGradient pointerEvents="none" colors={[clear, fade]} start={{ x: rtl ? 1 : 0, y: 0 }} end={{ x: rtl ? 0 : 1, y: 0 }} style={{ position: 'absolute', end: -s.xxl, top: 28, bottom: 0, width: 28 }} />
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.time')}</Txt>
          <Segmented value={time} onChange={(k) => set({ time: k })} options={TIMES.map((k) => ({ key: k, label: k === 'any' ? t('mood.any') : t('mood.min', { n: k }) }))} />
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: s.xxl, paddingTop: s.md, paddingBottom: s.xxl }}>
        <Button label={t('mood.go')} accessibilityLabel={`${t('mood.go')}. ${t('mood.summaryHint', { summary })}`} left={<Sparkles size={20} color={c.white} />} onPress={() => router.push('/cook/results')} />
      </View>
    </Screen>
  );
}
