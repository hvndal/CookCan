import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Clock, Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { GridSkeleton, useSettled } from '@/ui/skeleton';
import { Button, Headline, Row, Screen, Txt } from '@/ui/kit';
import { c, fixed, motion, r, s, shadow } from '@/ui/theme';

const GAP = s.md;

export default function Saved() {
  const { t } = useTranslation();
  const { allRecipes, saved, toggleSaved } = useStore();
  const { width } = useWindowDimensions();
  const list = allRecipes.filter((x) => saved.includes(x.id));
  const cell = (Math.min(width, 560) - s.xxl * 2 - GAP) / 2;
  const settled = useSettled();
  if (!settled) return (<Screen pad={false}><ScrollView scrollEnabled={false} contentContainerStyle={{ padding: s.xxl }}><GridSkeleton /></ScrollView></Screen>);
  return (
    <Screen pad={false}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ flexGrow: 1, padding: s.xxl, paddingTop: s.xxl, gap: s.xl }}>
        <View style={{ gap: 2 }}>
          <Headline poster={t('home.saved')} />
          {list.length > 0 ? <Txt v="bodyM" color={c.muted}>{t('saved.count', { count: list.length })}</Txt> : null}
        </View>
        {list.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(motion.base)} style={[shadow.lift, { borderRadius: r.xl, flex: 1, minHeight: 360 }]}>
            <View style={{ flex: 1, borderRadius: r.xl, overflow: 'hidden', minHeight: 360, justifyContent: 'flex-end', backgroundColor: c.wine }}>
              <Image source={TEXTURES.pantry} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} accessibilityIgnoresInvertColors />
              <LinearGradient colors={['rgba(94,18,41,0.05)', 'rgba(60,10,26,0.9)']} locations={[0.2, 1]} style={StyleSheet.absoluteFill} />
              <View style={{ padding: s.xxl, gap: s.lg }}>
                <View style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.9)' }}>
                  <Heart size={24} color={fixed.raspberryOnLight} strokeWidth={1.75} />
                </View>
                <View style={{ gap: s.xs }}>
                  <Txt v="titleL" color={fixed.onPhoto}>{t('saved.emptyTitle')}</Txt>
                  <Txt v="bodyM" color="rgba(250,243,232,0.88)">{t('saved.emptyBody')}</Txt>
                </View>
                <Button kind="light" label={t('saved.emptyCta')} onPress={() => router.navigate('/')} />
              </View>
            </View>
          </Animated.View>
        ) : (
          <Row wrap gap={GAP} style={{ alignItems: 'flex-start' }}>
            {list.map((x, i) => (
              <Animated.View key={x.id} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.base)} style={[shadow.card, { width: cell, borderRadius: r.lg }]}>
                <Pressable accessibilityRole="button" accessibilityLabel={`${x.title}, ${t('mood.min', { n: x.minutes })}`} onPress={() => router.push(`/cook/recipe/${x.id}`)}
                  style={({ pressed }) => ({ borderRadius: r.lg, overflow: 'hidden', aspectRatio: 0.82, backgroundColor: c.wine, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                  <Image source={TEXTURES[x.texture]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} accessibilityIgnoresInvertColors />
                  <LinearGradient colors={['rgba(43,16,22,0)', 'rgba(43,16,22,0.82)']} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
                  <View style={{ flex: 1, justifyContent: 'flex-end', padding: s.md, gap: 4 }}>
                    <Txt v="title" color={fixed.onPhoto} numberOfLines={3}>{x.title}</Txt>
                    <Row gap={5}><Clock size={13} color={fixed.onPhoto} /><Txt v="caption" color={fixed.onPhoto}>{t('mood.min', { n: x.minutes })}</Txt></Row>
                  </View>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t('saved.unsave')} hitSlop={6}
                  onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync(); toggleSaved(x.id); }}
                  style={{ position: 'absolute', top: 8, end: 8, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,251,245,0.88)' }}>
                  <Heart size={20} color={fixed.raspberryOnLight} fill={fixed.raspberryOnLight} strokeWidth={1.75} />
                </Pressable>
              </Animated.View>
            ))}
          </Row>
        )}
      </ScrollView>
    </Screen>
  );
}
