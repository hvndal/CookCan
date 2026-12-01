import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { CUISINES, DIETS, TIMES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Button, Chip, Headline, Row, Screen, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { c, s } from '@/ui/theme';

export default function Mood() {
  const { t } = useTranslation();
  const { cuisine, diets, time, set } = useStore();
  const toggleDiet = (d: string) => set({ diets: diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d] });
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xxl }}>
        <Nav step={t('mood.step')} back={t('common.back')} />
        <Headline lead={t('mood.lead')} poster={t('mood.poster')} />
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.cuisine')}</Txt>
          <Row wrap>{CUISINES.map((k) => <Chip key={k} label={t(`cuisine.${k}`)} selected={cuisine === k} onPress={() => set({ cuisine: k })} />)}</Row>
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.diet')}</Txt>
          <Row wrap>{DIETS.map((k) => <Chip key={k} label={t(`diet.${k}`)} selected={diets.includes(k)} onPress={() => toggleDiet(k)} />)}</Row>
        </View>
        <View style={{ gap: s.md }}>
          <Txt v="eyebrow" color={c.muted}>{t('mood.time')}</Txt>
          <Row wrap>{TIMES.map((k) => <Chip key={k} label={k === 'any' ? t('mood.any') : t('mood.min', { n: k })} selected={time === k} onPress={() => set({ time: k })} />)}</Row>
        </View>
      </ScrollView>
      <View style={{ padding: s.xxl, paddingTop: s.md }}>
        <Button label={t('mood.go')} left={<Sparkles size={20} color={c.white} />} onPress={() => router.push('/cook/results')} />
      </View>
    </Screen>
  );
}
