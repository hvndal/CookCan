import { router } from 'expo-router';
import { RotateCcw, SlidersHorizontal } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { usesMetric } from '@/i18n';
import { suggestRecipes } from '@/lib/ai';
import { type Recipe, TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Button, Headline, IconBtn, RecipeCard, Row, Screen, Tag, Txt } from '@/ui/kit';
import { Nav } from '@/ui/nav';
import { c, motion, s } from '@/ui/theme';

export default function Results() {
  const { t, i18n } = useTranslation();
  const { ingredients, cuisine, diets, time, recipes, saved, toggleSaved, set } = useStore();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    suggestRecipes({ ingredients: ingredients.filter((i) => i.selected).map((i) => i.name), cuisine, diets, time, locale: i18n.language, metric: usesMetric })
      .then((list) => { if (live) { set({ recipes: list }); setFailed(list.length === 0); } }).catch(() => { if (live) { set({ recipes: [] }); setFailed(true); } }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // Runs once per visit (and per retry): the inputs are fixed by the time this screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);
  const card = (x: Recipe, i: number, hero = false) => (
    <Animated.View key={x.id} entering={FadeInDown.delay(i * motion.stagger).duration(motion.base)}>
      <RecipeCard title={x.title} minutes={x.minutes} kcal={x.kcal} image={TEXTURES[x.texture]} ready={!x.missing} hero={hero} saved={saved.includes(x.id)}
        note={x.missing ? t('results.addItem', { item: x.missing }) : t('results.readyNote')} onSave={() => toggleSaved(x.id)} onPress={() => router.push(`/cook/recipe/${x.id}`)} />
    </Animated.View>
  );
  const ready = recipes.filter((x) => !x.missing), short = recipes.filter((x) => x.missing);
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, gap: s.xxl }}>
        <Nav back={t('common.back')} right={<IconBtn label={t('mood.cuisine')} onPress={() => router.back()}><SlidersHorizontal size={22} color={c.ink} /></IconBtn>} />
        {loading ? (
          <View style={{ gap: s.lg }}>
            <Txt v="lead" color={c.muted}>{t('results.thinking')}</Txt>
            {[0, 1, 2].map((i) => <Skeleton key={i} />)}
          </View>
        ) : failed ? (
          <View style={{ paddingVertical: 72, alignItems: 'center', gap: s.xl }}>
            <Txt v="titleL" center>{t('common.failed')}</Txt>
            <Button kind="light" label="" onPress={() => { setLoading(true); setFailed(false); setAttempt((n) => n + 1); }} left={<RotateCcw size={22} color={c.raspberry} />} />
          </View>
        ) : (
          <>
            <View style={{ gap: s.md }}>
              <Headline lead={t('results.lead')} poster={t('results.poster', { count: recipes.length })} size={40} />
              <Row wrap>
                <Tag label={t(`cuisine.${cuisine}`)} />
                {diets.map((d) => <Tag key={d} label={t(`diet.${d}`)} />)}
                <Tag label={time === 'any' ? t('mood.any') : t('mood.min', { n: time })} />
              </Row>
            </View>
            {ready.length ? <View style={{ gap: s.md }}><Row><Txt v="eyebrow">{t('results.ready')}</Txt><Txt v="caption" color={c.muted}>{t('results.readyNote')}</Txt></Row>{ready.map((x, i) => card(x, i, i === 0))}</View> : null}
            {short.length ? <View style={{ gap: s.md }}><Row><Txt v="eyebrow">{t('results.short')}</Txt><Txt v="caption" color={c.muted}>{t('results.shortNote')}</Txt></Row>{short.map((x, i) => card(x, i + ready.length))}</View> : null}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

/** Placeholder card that breathes while the recipes are being written. */
function Skeleton() {
  const o = useSharedValue(0.5);
  useEffect(() => { o.value = withRepeat(withSequence(withTiming(1, { duration: 800 }), withTiming(0.5, { duration: 800 })), -1); }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View style={[{ flexDirection: 'row', gap: s.md, padding: s.md, borderRadius: 24, backgroundColor: c.sand }, a]}>
      <View style={{ width: 92, height: 92, borderRadius: 16, backgroundColor: c.line }} />
      <View style={{ flex: 1, gap: s.sm, paddingTop: 4 }}>
        <View style={{ height: 18, width: '80%', borderRadius: 9, backgroundColor: c.line }} />
        <View style={{ height: 14, width: '45%', borderRadius: 7, backgroundColor: c.line }} />
      </View>
    </Animated.View>
  );
}
