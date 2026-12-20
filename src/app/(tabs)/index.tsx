import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bookmark, Camera } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useStore } from '@/lib/store';
import { Headline, Row, Screen, Txt } from '@/ui/kit';
import { c, r, s, shadow } from '@/ui/theme';

export default function Home() {
  const { t } = useTranslation();
  const { canScan, pro, scansLeft, saved } = useStore();
  const scan = () => router.push(canScan ? '/cook/scan' : '/unlock');
  return (
    <Screen pad={false} style={{ paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, gap: s.xxl }}>
        <Image source={require('@/assets/brand/wordmark-raspberry.png')} style={{ width: 153, height: 28 }} contentFit="contain" accessibilityLabel="CookCan" />
        <Headline lead={t('home.lead')} poster={t('home.poster')} />
        <Pressable accessibilityRole="button" onPress={scan} style={[shadow.card, { borderRadius: 32, overflow: 'hidden', aspectRatio: 0.86, backgroundColor: c.wine }]}>
          <Image source={require('@/assets/photos/pantry.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
          <LinearGradient colors={['rgba(43,16,22,0.05)', 'rgba(43,16,22,0.88)']} locations={[0.3, 1]} style={StyleSheet.absoluteFill} />
          <Image source={require('@/assets/brand/mark.png')} style={{ position: 'absolute', top: 18, start: 18, width: 64, height: 64 }} contentFit="contain" />
          <View style={{ position: 'absolute', start: 24, end: 24, bottom: 24, gap: s.md }}>
            <Txt v="titleL" color={c.cream}>{t('home.scanTitle')}</Txt>
            <Txt v="body" color="rgba(250,243,232,0.86)">{t('home.scanBody')}</Txt>
            <View style={[shadow.lift, { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: c.cream, borderRadius: r.pill, paddingVertical: 14, paddingStart: 18, paddingEnd: 22, marginTop: s.xs }]}>
              <Camera size={20} color={c.raspberry} strokeWidth={1.75} />
              <Txt v="label" color={c.raspberry}>{t('home.open')}</Txt>
            </View>
            {!pro ? <Txt v="caption" color="rgba(250,243,232,0.72)">{t('home.left', { count: scansLeft })}</Txt> : null}
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/saved')} style={{ backgroundColor: c.sand, borderRadius: 24, padding: s.lg }}>
          <Row between>
            <Row gap={s.md}><Bookmark size={24} color={c.ink} strokeWidth={1.75} /><Txt v="label">{t('home.saved')}</Txt></Row>
            <Txt v="caption" color={c.muted}>{t('home.savedCount', { count: saved.length })}</Txt>
          </Row>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
