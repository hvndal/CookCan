import { router } from 'expo-router';
import { SlidersHorizontal } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { usesMetric } from '@/i18n';
import { suggestRecipes } from '@/lib/ai';
import { type Recipe, TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Headline, IconBtn, RecipeCard, Row, Screen, Tag, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { c, motion, s } from '@/ui/theme';

export default function Results() {
  const { t, i18n } = useTranslation();
  const { ingredients, cuisine, diets, time, recipes, saved, toggleSaved, set } = useStore();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    suggestRecipes({ ingredients: ingredients.filter((i) => i.selected).map((i) => i.name), cuisine, diets, time, locale: i18n.language, metric: usesMetric })
      .then((list) => { if (live) set({ recipes: list }); }).catch(() => { if (live) { set({ recipes: [] }); Alert.alert(t('common.failed')); } }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // Runs once per visit: the inputs are fixed by the time this screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const card = (x: Recipe, i: number) => (
    <Animated.View key={x.id} entering={FadeInDown.delay(i * motion.stagger).duration(motion.base)}>
      <RecipeCard title={x.title} minutes={x.minutes} kcal={x.kcal} image={TEXTURES[x.texture]} ready={!x.missing} saved={saved.includes(x.id)}
        note={x.missing ? t('results.addItem', { item: x.missing }) : t('results.readyNote')} onSave={() => toggleSaved(x.id)} onPress={() => router.push(`/cook/recipe/${x.id}`)} />
    </Animated.View>
  );
  const ready = recipes.filter((x) => !x.missing), short = recipes.filter((x) => x.missing);
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xl }}>
        <Nav back={t('common.back')} right={<IconBtn label={t('mood.cuisine')} onPress={() => router.back()}><SlidersHorizontal size={22} color={c.ink} /></IconBtn>} />
        {loading ? (
          <View style={{ paddingVertical: 80, alignItems: 'center', gap: s.lg }}><ActivityIndicator color={c.raspberry} /><Txt v="lead" center>{t('results.thinking')}</Txt></View>
        ) : (
          <>
            <View style={{ gap: s.md }}>
              <Headline lead={t('results.lead')} poster={t('results.poster', { count: recipes.length })} size={64} />
              <Row wrap>
                <Tag label={t(`cuisine.${cuisine}`)} />
                {diets.map((d) => <Tag key={d} label={t(`diet.${d}`)} />)}
                <Tag label={time === 'any' ? t('mood.any') : t('mood.min', { n: time })} />
              </Row>
            </View>
            {ready.length ? <View style={{ gap: s.md }}><Row><Txt v="eyebrow">{t('results.ready')}</Txt><Txt v="caption" color={c.muted}>{t('results.readyNote')}</Txt></Row>{ready.map(card)}</View> : null}
            {short.length ? <View style={{ gap: s.md }}><Row><Txt v="eyebrow">{t('results.short')}</Txt><Txt v="caption" color={c.muted}>{t('results.shortNote')}</Txt></Row>{short.map((x, i) => card(x, i + ready.length))}</View> : null}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
