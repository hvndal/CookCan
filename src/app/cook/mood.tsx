import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Camera, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { useStore } from '@/lib/store';
import { Button, Headline, Screen, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { CuisineRail, DietChips, PeopleStepper, TimePicker } from '@/ui/usual';
import { c, s } from '@/ui/theme';

/** Asked before the photo (or the typing), and again when someone wants to change their mind on the results. */
export default function Mood() {
  const { next } = useLocalSearchParams<{ next?: 'scan' | 'type' | 'results' }>();
  const go = () => (next === 'scan' ? router.push('/cook/scan') : next === 'type' ? router.push({ pathname: '/cook/fix', params: { from: 'scan' } }) : router.replace('/cook/results'));
  const Icon = next === 'scan' ? Camera : next === 'type' ? ArrowRight : Sparkles;
  const { t } = useTranslation();
  const { cuisine, diets, avoid, time } = useStore();
  const label = t(next === 'scan' ? 'home.scanTitle' : next === 'type' ? 'common.continue' : 'mood.go');
  const { height } = useWindowDimensions();
  const compact = height < 700;
  // 'Italian · Keto, Vegan · 30 min', built from the same labels as the controls above.
  const summary = [t(`cuisine.${cuisine}`), diets.length ? diets.map((d) => t(`diet.${d}`)).join(', ') : null, time === 'any' ? t('mood.any') : t('mood.min', { n: time })].filter(Boolean).join(' · ');
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xxl }} showsVerticalScrollIndicator={false}>
        <Nav step={next === 'scan' ? t('cook.step', { n: 1, total: 3 }) : next === 'type' ? t('cook.step', { n: 1, total: 2 }) : undefined} back={t('common.back')} />
        <Headline lead={t('mood.lead')} poster={t('mood.poster')} />
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.cuisine')}</Txt>
          <CuisineRail compact={compact} />
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.diet')}</Txt>
          <DietChips />
          {avoid.length ? <Txt v="caption" color={c.muted}>{t('mood.without', { list: avoid.map((k) => t(`avoid.${k}`)).join(', ') })}</Txt> : null}
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.time')}</Txt>
          <TimePicker />
        </View>
        <PeopleStepper />
      </ScrollView>
      <View style={{ paddingHorizontal: s.xxl, paddingTop: s.md, paddingBottom: s.xxl }}>
        <Button label={label} accessibilityLabel={`${label}. ${t('mood.summaryHint', { summary })}`} left={<Icon size={20} color={c.white} />} onPress={go} />
      </View>
    </Screen>
  );
}
