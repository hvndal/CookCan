import { router } from 'expo-router';
import { Check, Plus, RotateCcw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useStore } from '@/lib/store';
import { Button, Headline, IngredientChip, Row, Screen, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { c, motion, r, s } from '@/ui/theme';

export default function Pick() {
  const { t } = useTranslation();
  const { ingredients, toggleIngredient, basics, set } = useStore();
  const count = ingredients.filter((i) => i.selected).length;
  const enough = count >= 3;
  let n = 0;
  const group = (g: 'fresh' | 'fridge' | 'added', title: string) => {
    const items = ingredients.filter((i) => i.group === g);
    if (!items.length) return null;
    return (
      <View style={{ gap: s.md }}>
        <Txt v="eyebrow" color={c.muted}>{title}</Txt>
        <Row wrap>
          {items.map((i) => (
            <Animated.View key={i.id} entering={FadeInDown.delay(n++ * 60).duration(motion.base)}>
              <IngredientChip label={i.name} selected={i.selected} onPress={() => toggleIngredient(i.id)} />
            </Animated.View>
          ))}
        </Row>
      </View>
    );
  };
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xl }}>
        <Nav step={t('pick.step')} back={t('common.back')} right={
          <Pressable accessibilityRole="button" onPress={() => router.replace('/cook/scan')} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <RotateCcw size={16} color={c.raspberry} /><Txt v="labelM" color={c.raspberry}>{t('pick.rescan')}</Txt>
          </Pressable>} />
        <View style={{ gap: s.sm }}>
          <Headline lead={t('pick.lead')} poster={t('pick.poster')} />
          <Txt v="bodyM" color={c.muted}>{t('pick.body')}</Txt>
        </View>
        {group('fresh', t('pick.fresh'))}
        {group('fridge', t('pick.fridge'))}
        {group('added', t('pick.added'))}
        <Pressable accessibilityRole="button" onPress={() => router.push('/cook/fix')} style={{ flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: r.md, padding: s.lg }}>
          <Plus size={20} color={c.muted} /><Txt v="bodyM" color={c.muted}>{t('pick.add')}</Txt>
        </Pressable>
        <Row between>
          <Txt v="bodyM" style={{ flex: 1 }}>{t('pick.basics')}</Txt>
          <Switch value={basics} onValueChange={(v) => set({ basics: v })} trackColor={{ true: c.herb, false: c.line }} />
        </Row>
      </ScrollView>
      <View style={{ padding: s.xxl, paddingTop: s.md, gap: s.md }}>
        <Row gap={4} style={{ justifyContent: 'center' }}>
          {enough ? <Check size={16} color={c.herb} /> : null}
          <Txt v="labelS" color={enough ? c.herb : c.raspberry}>{enough ? t('pick.selected', { count }) : t('pick.more')}</Txt>
        </Row>
        <Button label={t('pick.next')} disabled={count === 0} onPress={() => router.push('/cook/mood')} />
      </View>
    </Screen>
  );
}
