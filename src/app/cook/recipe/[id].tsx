import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check, ChevronLeft, Clock, Flame, Heart, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Headline, IconBtn, Row, Tag, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function RecipeScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, saved, toggleSaved, cuisine, diets } = useStore();
  const inset = useSafeAreaInsets();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });
  // Stretchy hero: pulls taller when overscrolled, drifts slower than the page when scrolled.
  const heroStyle = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(y.value, [-200, 0, 400], [-100, 0, 160], 'clamp') }, { scale: interpolate(y.value, [-200, 0], [1.5, 1], 'clamp') }] }));
  const x = recipes.find((q) => q.id === id);
  if (!x) return null;
  const isSaved = saved.includes(x.id);
  const stat = (Icon: typeof Clock, value: string, label: string) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Icon size={20} color={c.raspberry} strokeWidth={1.5} /><Txt v="title">{value}</Txt><Txt v="caption" color={c.muted}>{label}</Txt>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <StatusBar style="light" />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: inset.bottom + s.xxl }}>
        <View style={{ height: 400, overflow: 'hidden' }}>
          <Animated.View style={[{ flex: 1 }, heroStyle]}><Image source={TEXTURES[x.texture]} style={{ flex: 1 }} contentFit="cover" transition={300} /></Animated.View>
          <LinearGradient colors={['rgba(26,13,13,0.6)', 'rgba(26,13,13,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 140 }} />
          <Row between style={{ position: 'absolute', top: inset.top + s.sm, left: s.xxl, right: s.xxl }}>
            <IconBtn glass label={t('common.back')} onPress={() => router.back()}><ChevronLeft size={22} color={c.white} /></IconBtn>
            <IconBtn glass label={t('common.save')} onPress={() => toggleSaved(x.id)}><Heart size={22} color={isSaved ? c.pink : c.white} fill={isSaved ? c.pink : 'none'} /></IconBtn>
          </Row>
        </View>
        <View style={{ padding: s.xxl, gap: s.xl, marginTop: -32, backgroundColor: c.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}>
          <View style={{ gap: s.md }}>
            <Headline poster={x.title} color={c.ink} />
            <Row wrap>
              <Tag label={t(`cuisine.${cuisine}`)} />
              {diets.map((d) => <Tag key={d} label={t(`diet.${d}`)} />)}
              {x.missing ? <Tag label={t('results.addItem', { item: x.missing })} /> : <Tag tone="herb" label={t('results.readyNote')} />}
            </Row>
          </View>
          <Row gap={s.sm} style={{ alignItems: 'stretch', paddingVertical: s.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
            {stat(Clock, `${x.minutes} min`, t('recipe.total'))}{stat(Users, String(x.servings), t('recipe.servings'))}{stat(Flame, String(x.kcal), t('recipe.kcal'))}
          </Row>
          <Txt v="caption" color={c.muted}>{t('recipe.per', { macros: x.macros })}</Txt>
          <View style={{ gap: s.md }}>
            <Txt v="eyebrow">{t('recipe.ingredients')}</Txt>
            {x.ingredients.map(([name, amount]) => (
              <Row key={name} between>
                <Row gap={s.md} style={{ flex: 1 }}>
                  <View style={{ width: 24, height: 24, borderRadius: r.pill, backgroundColor: c.herbTint, alignItems: 'center', justifyContent: 'center' }}><Check size={14} color={c.herbDeep} /></View>
                  <Txt style={{ flex: 1 }}>{name}</Txt>
                </Row>
                <Txt v="bodyM" color={c.muted}>{amount}</Txt>
              </Row>
            ))}
          </View>
          <View style={{ gap: s.lg }}>
            <Txt v="eyebrow">{t('recipe.method')}</Txt>
            {x.steps.map((step, i) => (
              <Row key={step} gap={s.md} style={{ alignItems: 'flex-start' }}>
                <Txt v="titleL" color={c.raspberry} style={{ width: 32 }}>{i + 1}</Txt>
                <Txt style={{ flex: 1 }}>{step}</Txt>
              </Row>
            ))}
          </View>
          <Txt v="caption" color={c.muted}>{t('recipe.disclaimer')}</Txt>
        </View>
      </Animated.ScrollView>
    </View>
  );
}
