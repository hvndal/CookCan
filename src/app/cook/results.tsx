import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Plus, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { usesMetric } from '@/i18n';
import { Offline, ServerRefusal, suggestRecipes } from '@/lib/ai';
import { type Recipe, TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Button, Headline, IconBtn, RecipeCard, Row, Screen, Tag, Txt } from '@/ui/kit';
import { useCountUp, usePress, useRise } from '@/ui/motion';
import { Nav } from '@/ui/nav';
import { ListSkeleton } from '@/ui/skeleton';
import { c, s, shadow } from '@/ui/theme';

/** Lowercase, accent-free, singular words, so "Tomatoes" meets "cherry tomato". */
const words = (n: string) => n.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));
const same = (a: string, b: string) => { const x = words(a), y = words(b); return x.length > 0 && y.length > 0 && (x.every((w) => y.includes(w)) || y.every((w) => x.includes(w))); };
/** The recipe's own ingredient names the cook already has. Grouped pantry lines ("Olive oil, salt, pepper") are not counted. */
const matchedOf = (names: string[], x: Recipe) => x.ingredients.map(([n]) => n).filter((n) => !n.includes(',') && names.some((u) => same(u, n)));
/** How many of the chosen ingredients a recipe uses. */
const uses = (names: string[], x: Recipe) => names.filter((u) => x.ingredients.some(([n]) => !n.includes(',') && same(u, n))).length;

export default function Results() {
  const { t, i18n } = useTranslation();
  const { ingredients, cuisine, diets, avoid, time, servings, basics, recipes, saved, toggleSaved, set, signOut, pro, refresh } = useStore();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState<false | 'error' | 'limit' | 'offline'>(false);
  const [attempt, setAttempt] = useState(0);
  const seen = useRef<string[]>([]);
  const rise = useRise();
  const scroll = useRef<ScrollView>(null);
  const shortY = useRef(0);
  const names = ingredients.filter((i) => i.selected).map((i) => i.name);
  // The request reads the latest inputs through a ref, so the effect below depends only on the retry counter.
  const latest = useRef({ names, cuisine, diets, avoid, time, servings, basics, lang: i18n.language, set, signOut, pro, refresh });
  useEffect(() => { latest.current = { names, cuisine, diets, avoid, time, servings, basics, lang: i18n.language, set, signOut, pro, refresh }; });
  useEffect(() => {
    let live = true;
    const { names: n, cuisine: cu, diets: di, avoid: av, time: ti, servings: sv, basics: ba, lang } = latest.current;
    suggestRecipes({ ingredients: n, cuisine: cu, diets: di, avoid: av, time: ti, servings: sv, basics: ba, seen: seen.current, locale: lang, metric: usesMetric })
      .then((list) => { if (live) { latest.current.set({ recipes: list }); setFailed(false); } })
      .catch((e) => {
        if (!live) return;
        latest.current.set({ recipes: [] });
        if (e instanceof ServerRefusal && e.status === 401) { latest.current.signOut(); return; }
        if (e instanceof ServerRefusal && e.status === 402) {
          if (!latest.current.pro || e.usage?.pro) { router.replace('/unlock'); return; }
          latest.current.refresh(); // perhaps only a renewal the server has not heard of: checked with Apple, then "try again" works
        }
        setFailed(e instanceof Offline ? 'offline' : e instanceof ServerRefusal && e.status === 429 ? 'limit' : 'error');
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [attempt]);
  const card = (x: Recipe, i: number, hero = false) => {
    const n = uses(names, x);
    const have = matchedOf(names, x);
    return (
      <Animated.View key={x.id} entering={rise(i)}>
        <RecipeCard title={x.title} minutes={x.minutes} kcal={x.kcal} image={TEXTURES[x.texture]} ready={!x.missing} hero={hero} matched={have} lacking={x.missing} saved={saved.includes(x.id)}
          meta={n > 0 ? t('results.uses', { count: n }) : undefined}
          note={x.missing ? t('results.addItem', { item: x.missing }) : t('results.readyNote')} onSave={() => toggleSaved(x.id)} onPress={() => router.push(`/cook/recipe/${x.id}`)} />
      </Animated.View>
    );
  };
  const ready = recipes.filter((x) => !x.missing), short = recipes.filter((x) => x.missing);
  const shown = useCountUp(loading || failed ? 0 : recipes.length);
  const change = () => router.replace({ pathname: '/cook/mood', params: { next: 'results' } });
  const retry = () => { setLoading(true); setFailed(false); setAttempt((n) => n + 1); };
  /** Asks again, telling the server which dishes were already shown. Uses no scan. */
  const more = () => { seen.current = [...seen.current, ...recipes.map((x) => x.title)].slice(-12); scroll.current?.scrollTo({ y: 0, animated: false }); retry(); };
  return (
    <Screen pad={false}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: s.xxl, paddingTop: s.sm, paddingBottom: s.xxxl * 2, gap: s.xxl }} showsVerticalScrollIndicator={false}>
        <Nav back={t('common.back')} right={<IconBtn label={t('results.refine')} onPress={change}><SlidersHorizontal size={22} color={c.ink} /></IconBtn>} />
        {loading ? (
          <View style={{ gap: s.lg }}>
            <Txt v="lead" color={c.muted}>{t('results.thinking')}</Txt>
            <ListSkeleton />
          </View>
        ) : failed ? (
          <View style={{ paddingTop: s.xxl, alignItems: 'center', gap: s.xl }}>
            <View style={[shadow.card, { width: 160, height: 160, borderRadius: 80, backgroundColor: c.blush }]}>
              <Image source={TEXTURES.pantry} style={{ width: 160, height: 160, borderRadius: 80 }} contentFit="cover" accessible={false} />
            </View>
            <Txt v="titleL" center>{failed === 'limit' ? t('results.limit') : failed === 'offline' ? t('common.offline') : t('common.failed')}</Txt>
            <Button kind="light" label={t('results.retry')} onPress={retry} left={<RotateCcw size={22} color={c.raspberry} />} />
          </View>
        ) : recipes.length === 0 ? (
          <Animated.View entering={rise(0)} style={{ paddingTop: s.xxl, alignItems: 'center', gap: s.xl }}>
            <View style={[shadow.card, { width: 160, height: 160, borderRadius: 80, backgroundColor: c.blush }]}>
              <Image source={TEXTURES.pantry} style={{ width: 160, height: 160, borderRadius: 80 }} contentFit="cover" accessible={false} />
            </View>
            <View style={{ gap: s.sm, alignItems: 'center' }}>
              <Txt v="titleL" center accessibilityRole="header">{t('results.emptyTitle')}</Txt>
              <Txt color={c.muted} center>{t('results.emptyBody')}</Txt>
            </View>
            <Button label={t('results.emptyCta')} onPress={change} left={<SlidersHorizontal size={20} color={c.white} />} />
          </Animated.View>
        ) : (
          <>
            <View style={{ gap: s.md }}>
              <Headline lead={t('results.lead')} poster={t('results.poster', { count: shown })} accessibilityLabel={t('results.poster', { count: recipes.length })} size={40} />
              <Row wrap>
                <Tag label={t(`cuisine.${cuisine}`)} />
                {diets.map((d) => <Tag key={d} label={t(`diet.${d}`)} tone="sand" />)}
                <Tag label={time === 'any' ? t('mood.any') : t('mood.min', { n: time })} tone="butter" />
              </Row>
            </View>
            {ready.length ? <View style={{ gap: s.md }}><Row wrap><Txt v="eyebrow" accessibilityRole="header">{t('results.ready')}</Txt><Txt v="caption" color={c.muted}>{t('results.readyNote')}</Txt></Row>{ready.map((x, i) => card(x, i, i === 0))}</View> : null}
            {ready.length && short.length ? (
              <Animated.View entering={rise(ready.length)}>
                <Unlock count={short.length} label={t('results.unlock', { count: short.length })} onPress={() => scroll.current?.scrollTo({ y: Math.max(0, shortY.current - s.lg), animated: true })} />
              </Animated.View>
            ) : null}
            {short.length ? (
              <View style={{ gap: s.md }} onLayout={(e) => { shortY.current = e.nativeEvent.layout.y; }}>
                <Row wrap><Txt v="eyebrow" accessibilityRole="header">{t('results.short')}</Txt><Txt v="caption" color={c.muted}>{t('results.shortNote')}</Txt></Row>
                {short.map((x, i) => card(x, i + ready.length + 1))}
              </View>
            ) : null}
            <Button kind="light" label={t('results.more')} left={<Sparkles size={20} color={c.raspberry} />} onPress={more} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

/** Soft blush nudge: one more ingredient opens up more dishes. Scrolls to them on tap. */
function Unlock({ label, onPress }: { count: number; label: string; onPress: () => void }) {
  const p = usePress(0.98);
  return (
    <Animated.View style={[p.style, shadow.soft, { borderRadius: 24, backgroundColor: c.blush }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} onPressIn={p.onPressIn} onPressOut={p.onPressOut}
        style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, padding: s.lg, minHeight: 64 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}><Plus size={22} color={c.raspberry} strokeWidth={2} /></View>
        <Txt v="label" color={c.ink} style={{ flex: 1 }}>{label}</Txt>
      </Pressable>
    </Animated.View>
  );
}

