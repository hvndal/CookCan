import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bookmark, Camera } from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { CUISINE_PHOTOS, TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { HomeSkeleton, useSettled } from '@/ui/skeleton';
import { Headline, Row, Screen, Txt } from '@/ui/kit';
import { usePress, useRise } from '@/ui/motion';
import { PhotoCard, Rail, RailTitle } from '@/ui/rails';
import { c, fixed, r, s, shadow } from '@/ui/theme';

/** Static ideas for tonight: a dish photograph per cuisine. The starting card rotates daily so the rail never looks stale. */
const IDEAS = [
  { cuisine: 'italian', image: TEXTURES.pasta }, { cuisine: 'french', image: TEXTURES.olive }, { cuisine: 'middleEastern', image: TEXTURES.tomato },
  { cuisine: 'greek', image: TEXTURES.salad }, { cuisine: 'mediterranean', image: TEXTURES.lemon }, { cuisine: 'mexican', image: CUISINE_PHOTOS.mexican },
] as const;

export default function Home() {
  const { t } = useTranslation();
  const { canScan, pro, tier, scansLeft, saved, recipes, set } = useStore();
  const rise = useRise();
  const press = usePress(0.98);
  const go = () => router.push(canScan ? '/cook/scan' : '/unlock');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.goodMorning') : hour < 18 ? t('home.goodAfternoon') : t('home.goodEvening');
  const mine = useMemo(() => recipes.filter((x) => saved.includes(x.id)), [recipes, saved]);
  const ideas = useMemo(() => { const k = new Date().getDate() % IDEAS.length; return [...IDEAS.slice(k), ...IDEAS.slice(0, k)]; }, []);
  const settled = useSettled();
  const drift = useSharedValue(0);
  const calm = useReducedMotion();
  useEffect(() => {
    if (calm) return;
    drift.set(withRepeat(withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => cancelAnimation(drift);
  }, [calm, drift]);
  const kenBurns = useAnimatedStyle(() => ({ transform: [{ scale: 1 + drift.get() * 0.08 }, { translateX: drift.get() * -10 }] }));
  if (!settled) return (<Screen pad={false} style={{ paddingBottom: 0 }}><ScrollView scrollEnabled={false} contentContainerStyle={{ padding: s.xxl, paddingBottom: s.xxxl * 2 }}><HomeSkeleton /></ScrollView></Screen>);
  return (
    <Screen pad={false} style={{ paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, paddingBottom: s.xxxl * 2, gap: s.xxl }} showsVerticalScrollIndicator={false}>
        <Image source={require('@/assets/brand/wordmark-raspberry.png')} style={{ width: 153, height: 28 }} contentFit="contain" accessibilityLabel="CookCan" />
        <Animated.View entering={rise(0)} style={{ gap: s.xs }}>
          <Txt v="bodyM" color={c.muted}>{greeting}</Txt>
          <Headline lead={t('home.lead')} poster={t('home.poster')} />
        </Animated.View>
        <Animated.View entering={rise(1)} style={[press.style, shadow.card, { borderRadius: 32, backgroundColor: c.wine }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('home.scanTitle')}. ${t('home.scanBody')}`} onPress={go} onPressIn={press.onPressIn} onPressOut={press.onPressOut}
            style={{ borderRadius: 32, overflow: 'hidden', aspectRatio: 0.86 }}>
            <Animated.View style={[StyleSheet.absoluteFill, kenBurns]}><Image source={require('@/assets/photos/pantry.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} /></Animated.View>
            <LinearGradient colors={['rgba(43,16,22,0.05)', 'rgba(43,16,22,0.88)']} locations={[0.3, 1]} style={StyleSheet.absoluteFill} />
            <Image source={require('@/assets/brand/mark.png')} style={{ position: 'absolute', top: 18, start: 18, width: 64, height: 64 }} contentFit="contain" />
            <View style={{ position: 'absolute', start: 24, end: 24, bottom: 24, gap: s.md }}>
              <Txt v="titleL" color={fixed.onPhoto}>{t('home.scanTitle')}</Txt>
              <Txt v="body" color="rgba(250,243,232,0.86)">{t('home.scanBody')}</Txt>
              <View style={[shadow.lift, { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: c.cream, borderRadius: r.pill, paddingVertical: 14, paddingStart: 18, paddingEnd: 22, marginTop: s.xs }]}>
                <Camera size={20} color={c.raspberry} strokeWidth={1.75} />
                <Txt v="label" color={c.raspberry}>{t('home.open')}</Txt>
              </View>
              {!pro ? <Txt v="caption" color="rgba(250,243,232,0.72)">{t('home.left', { count: scansLeft })}</Txt> : tier && Number.isFinite(scansLeft) ? <Txt v="caption" color="rgba(250,243,232,0.72)">{t('you.monthLeft', { n: scansLeft })}</Txt> : null}
            </View>
          </Pressable>
        </Animated.View>

        {mine.length > 0 ? (
          <Animated.View entering={rise(2)} style={{ gap: s.xs }}>
            <RailTitle title={t('home.again')} caption={t('home.savedDishes')} />
            <Rail>
              {mine.map((x) => <PhotoCard key={x.id} image={TEXTURES[x.texture]} title={x.title} minutes={t('mood.min', { n: x.minutes })} onPress={() => router.push(`/cook/recipe/${x.id}`)} />)}
            </Rail>
          </Animated.View>
        ) : null}

        <Animated.View entering={rise(3)} style={{ gap: s.xs }}>
          <RailTitle title={t('home.inspiration')} caption={t('home.inspirationNote')} />
          <Rail>
            {ideas.map((x) => (
              <PhotoCard key={x.cuisine} image={x.image} title={t(`cuisine.${x.cuisine}`)} onPress={() => { set({ cuisine: x.cuisine }); go(); }} />
            ))}
          </Rail>
        </Animated.View>

        <Animated.View entering={rise(4)}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('home.saved')}, ${t('home.savedCount', { count: saved.length })}`} onPress={() => router.push('/(tabs)/saved')}
            style={[shadow.soft, { backgroundColor: c.blush, borderRadius: 24, padding: s.lg, minHeight: 64, justifyContent: 'center' }]}>
            <Row between>
              <Row gap={s.md} style={{ flexShrink: 1 }}><Bookmark size={24} color={c.ink} strokeWidth={1.75} /><Txt v="label" style={{ flexShrink: 1 }}>{t('home.saved')}</Txt></Row>
              <Txt v="caption" color={c.muted}>{t('home.savedCount', { count: saved.length })}</Txt>
            </Row>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
