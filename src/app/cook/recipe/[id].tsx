import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, Clock, Flame, Heart, Plus, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { I18nManager, ScrollView, Text, useColorScheme, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { GlassButton, Headline, IconBtn, Row, Tag, Txt } from '@/ui/kit';
import { RecipeSkeleton, useSettled } from '@/ui/skeleton';
import { splitStep } from '@/ui/step-timer';
import { c, fixed, r, s } from '@/ui/theme';

/** Is this recipe line the one thing the user is short of? Loose word match, since the lists are written separately. */
function isMissing(name: string, missing?: string) {
  if (!missing) return false;
  const a = name.toLowerCase(), b = missing.toLowerCase();
  if (a.includes(b) || b.includes(a)) return true;
  return b.split(/\s+/).some((w) => w.length > 2 && a.includes(w));
}

/** Wraps data text in Unicode isolates so English fragments cannot reorder an RTL sentence. */
const iso = (text: string) => `\u2068${text}\u2069`;

export default function RecipeScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, saved, toggleSaved, cuisine } = useStore();
  const inset = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });
  // Stretchy hero: pulls taller when overscrolled, drifts slower than the page when scrolled.
  const heroStyle = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(y.value, [-200, 0, 400], [-100, 0, 160], 'clamp') }, { scale: interpolate(y.value, [-200, 0], [1.5, 1], 'clamp') }] }));
  const x = recipes.find((q) => q.id === id);
  const settled = useSettled(350);
  if (!x) return null;
  if (!settled) return (<View style={{ flex: 1, backgroundColor: c.cream }}><ScrollView scrollEnabled={false}><RecipeSkeleton /></ScrollView></View>);
  const isSaved = saved.includes(x.id);
  const Next = I18nManager.isRTL ? ArrowLeft : ArrowRight;
  const stat = (Icon: typeof Clock, value: string, label: string) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Icon size={20} color={c.muted} strokeWidth={1.5} /><Txt v="title">{value}</Txt><Txt v="caption" color={c.muted}>{label}</Txt>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <StatusBar style="light" />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: inset.bottom + 130 }}>
        <View style={{ height: 400, overflow: 'hidden' }}>
          <Animated.View style={[{ flex: 1 }, heroStyle]}><Image source={TEXTURES[x.texture]} style={{ flex: 1 }} contentFit="cover" transition={300} /></Animated.View>
          <LinearGradient colors={['rgba(26,13,13,0.6)', 'rgba(26,13,13,0)']} style={{ position: 'absolute', top: 0, start: 0, end: 0, height: 140 }} />
          <Row between style={{ position: 'absolute', top: inset.top + s.sm, start: s.xxl, end: s.xxl }}>
            <IconBtn glass label={t('common.back')} onPress={() => router.back()}><ChevronLeft size={22} color={c.white} /></IconBtn>
            <IconBtn glass label={isSaved ? t('saved.unsave') : t('common.save')} onPress={() => toggleSaved(x.id)}><Heart size={22} color={isSaved ? c.pink : c.white} fill={isSaved ? c.pink : 'none'} /></IconBtn>
          </Row>
        </View>
        <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', padding: s.xxl, gap: s.xl, marginTop: -32, backgroundColor: c.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}>
          <View style={{ gap: s.md }}>
            <Headline poster={x.title} color={c.ink} />
            <Row wrap>
              {cuisine !== 'surprise' ? <Tag tone="sand" label={t(`cuisine.${cuisine}`)} /> : null}
              {x.missing ? <Tag tone="sand" label={t('results.addItem', { item: iso(x.missing) })} /> : <Tag tone="herb" label={t('results.readyNote')} />}
            </Row>
          </View>
          <Row gap={s.sm} style={{ alignItems: 'stretch', paddingVertical: s.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
            {stat(Clock, t('mood.min', { n: x.minutes }), t('recipe.total'))}{stat(Users, String(x.servings), t('recipe.servings'))}{stat(Flame, String(x.kcal), t('recipe.kcal'))}
          </Row>
          <Txt v="caption" color={c.muted}>{t('recipe.per', { macros: iso(x.macros) })}</Txt>
          <View style={{ gap: s.md }}>
            <Txt v="titleL" accessibilityRole="header">{t('recipe.ingredients')}</Txt>
            {x.ingredients.map(([name, amount]) => {
              const need = isMissing(name, x.missing);
              return (
                <Row key={name} between gap={s.lg} style={{ minHeight: 44 }} >
                  <View accessible accessibilityLabel={`${name}, ${amount}. ${need ? t('recipe.need') : t('recipe.have')}`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: s.md }}>
                    <View style={{ width: 26, height: 26, borderRadius: r.pill, backgroundColor: need ? c.blush : c.herbTint, alignItems: 'center', justifyContent: 'center' }}>
                      {need ? <Plus size={15} color={c.raspberry} strokeWidth={2.25} /> : <Check size={15} color={c.herbDeep} strokeWidth={2.25} />}
                    </View>
                    <Txt style={[{ flex: 1 }, need && { fontWeight: '600' }]}>{name}</Txt>
                  </View>
                  <Txt v="bodyM" color={c.muted} style={{ flexShrink: 0, maxWidth: '40%', textAlign: I18nManager.isRTL ? 'left' : 'right' }}>{amount}</Txt>
                </Row>
              );
            })}
          </View>
          <View style={{ gap: s.xl }}>
            <Txt v="titleL" accessibilityRole="header">{t('recipe.method')}</Txt>
            {x.steps.map((step, i) => (
              <Row key={step} gap={s.lg} style={{ alignItems: 'flex-start' }}>
                <Txt v="titleL" color={c.muted} style={{ width: 40, fontSize: 38, lineHeight: 42 }}>{i + 1}</Txt>
                <Txt style={{ flex: 1, lineHeight: 26, paddingTop: 4 }}>
                  {splitStep(step).map((seg, k) => seg.kind === 'plain' ? seg.text : <Text key={k} style={{ fontWeight: '600' }}>{seg.text}</Text>)}
                </Txt>
              </Row>
            ))}
          </View>
          <Txt v="caption" color={c.muted}>{t('recipe.disclaimer')}</Txt>
        </View>
      </Animated.ScrollView>
      {/* Sticky action: the page fades into it so the button never looks pasted on. */}
      <View pointerEvents="box-none" style={{ position: 'absolute', start: 0, end: 0, bottom: 0 }}>
        <LinearGradient pointerEvents="none" colors={dark ? ['rgba(26,16,18,0)', fixed.pageDark] : ['rgba(251,239,203,0)', fixed.pageLight]} locations={[0, 0.55]} style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 }} />
        <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: s.xxl, paddingTop: s.xxl, paddingBottom: Math.max(inset.bottom, s.lg) }}>
          <GlassButton label={t('recipe.start')} right={<Next size={20} color={c.white} />} onPress={() => router.push({ pathname: '/cook/cooking', params: { id: x.id } })} />
        </View>
      </View>
    </View>
  );
}
