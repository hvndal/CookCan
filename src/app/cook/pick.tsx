import { router } from 'expo-router';
import { Plus, RotateCcw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion, ZoomIn } from 'react-native-reanimated';

import { useStore } from '@/lib/store';
import { estimateDishes, IngredientTile, tileGap } from '@/ui/ingredients';
import { Button, Headline, Row, Screen, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { PickSkeleton, useSettled } from '@/ui/skeleton';
import { c, f, motion, r, s, shadow } from '@/ui/theme';

export default function Pick() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const { ingredients, toggleIngredient, basics, set } = useStore();
  const count = ingredients.filter((i) => i.selected).length;
  const dishes = estimateDishes(count);
  const settled = useSettled(350);
  let n = 0;
  const group = (g: 'fresh' | 'fridge' | 'added', title: string) => {
    const items = ingredients.filter((i) => i.group === g);
    if (!items.length) return null;
    return (
      <View style={{ gap: s.md }}>
        <Txt v="title">{title}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tileGap }}>
          {items.map((i) => (
            <IngredientTile key={i.id} ing={i} index={n++} selected={i.selected} label={i.name} onPress={() => toggleIngredient(i.id)} />
          ))}
        </View>
      </View>
    );
  };
  if (!settled) return (<Screen pad={false}><ScrollView scrollEnabled={false} contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xl }}><Nav step={t('cook.step', { n: 3, total: 3 })} back={t('common.back')} /><PickSkeleton /></ScrollView></Screen>);
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xl }}>
        <Nav step={t('cook.step', { n: 3, total: 3 })} back={t('common.back')} right={
          <Pressable accessibilityRole="button" accessibilityLabel={t('pick.rescan')} onPress={() => router.replace('/cook/scan')} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <RotateCcw size={16} color={c.raspberry} /><Txt v="labelM" color={c.raspberry}>{t('pick.rescan')}</Txt>
          </Pressable>} />
        <View style={{ gap: s.sm }}>
          <Headline lead={t('pick.lead')} poster={t('pick.poster')} />
          <Txt v="bodyM" color={c.muted}>{t('pick.body')}</Txt>
        </View>
        {group('fresh', t('pick.fresh'))}
        {group('fridge', t('pick.fridge'))}
        {group('added', t('pick.added'))}
        <Pressable accessibilityRole="button" accessibilityLabel={t('pick.add')} onPress={() => router.push('/cook/fix')}
          style={[{ flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: c.surface, borderRadius: r.lg, padding: s.lg, minHeight: 56 }, shadow.card]}>
          <Plus size={20} color={c.muted} /><Txt v="bodyM" color={c.muted}>{t('pick.add')}</Txt>
        </Pressable>
        <Animated.View entering={reduced ? undefined : FadeInDown.duration(motion.base)} style={[{ backgroundColor: c.surface, borderRadius: r.lg, padding: s.lg, minHeight: 64 }, shadow.card]}>
          <Row between gap={s.md}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt v="bodyM">{t('pick.basics')}</Txt>
              <Txt v="caption" color={c.muted}>{t('pick.basicsHint')}</Txt>
            </View>
            <Switch value={basics} onValueChange={(v) => set({ basics: v })} trackColor={{ true: c.raspberryFill, false: c.sand }} ios_backgroundColor={c.sand} thumbColor={c.white} accessibilityLabel={t('pick.basics')} />
          </Row>
        </Animated.View>
      </ScrollView>
      <View style={[{ backgroundColor: c.surface, borderTopStartRadius: 28, borderTopEndRadius: 28, paddingHorizontal: s.xxl, paddingTop: s.lg, paddingBottom: s.lg, gap: s.md }, shadow.soft, { shadowOffset: { width: 0, height: -3 } }]}>
        <Row gap={s.md} style={{ minHeight: 48 }}>
          <Animated.Text key={dishes} entering={reduced ? undefined : ZoomIn.springify().damping(14)} allowFontScaling={false} accessibilityLabel={String(dishes)} style={{ fontFamily: f.serif, fontSize: 34, lineHeight: 40, color: c.ink, minWidth: 44, textAlign: 'center' }}>{dishes}</Animated.Text>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt v="labelM">{t('pick.dishes', { count: dishes })}</Txt>
            <Txt v="caption" color={c.muted} accessibilityLiveRegion="polite">
              {count >= 3 ? t('pick.selected', { count }) : count === 0 ? t('pick.more') : t('pick.addMore', { count: 3 - count })}
            </Txt>
          </View>
        </Row>
        <Button label={t('mood.go')} disabled={count === 0} onPress={() => router.push('/cook/results')} />
      </View>
    </Screen>
  );
}
