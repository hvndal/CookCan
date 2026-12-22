import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { Button, Headline, Screen, Txt } from '@/ui/kit';
import { AvoidChips, CuisineRail, DietChips, PeopleStepper, TimePicker } from '@/ui/usual';
import { c, s } from '@/ui/theme';

/** The answers from onboarding, editable at any time. Changes save as they are made. */
export default function Preferences() {
  const { t } = useTranslation();
  const part = (title: string, children: ReactNode, note?: string) => (
    <View style={{ gap: s.md }}>
      <Txt v="title" accessibilityRole="header">{title}</Txt>
      {children}
      {note ? <Txt v="caption" color={c.muted}>{note}</Txt> : null}
    </View>
  );
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.xxxl, gap: s.xxxl }} showsVerticalScrollIndicator={false}>
        <Headline lead={t('onb.usualLead')} poster={t('onb.usualPoster')} />
        {part(t('mood.diet'), <DietChips none />)}
        {part(`${t('onb.avoidLead')} ${t('onb.avoidPoster')}`, <AvoidChips none />, t('onb.avoidBody'))}
        {part(t('mood.cuisine'), <CuisineRail compact />)}
        <PeopleStepper />
        {part(t('mood.time'), <TimePicker />)}
      </ScrollView>
      <View style={{ paddingHorizontal: s.xxl, paddingVertical: s.lg }}><Button label={t('fix.done')} onPress={() => router.back()} /></View>
    </Screen>
  );
}
