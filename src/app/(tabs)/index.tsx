import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Bookmark, Camera } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';

import { useStore } from '@/lib/store';
import { Headline, Row, Screen, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function Home() {
  const { t } = useTranslation();
  const { canScan, pro, scansLeft, saved } = useStore();
  const scan = () => router.push(canScan ? '/cook/scan' : '/unlock');
  return (
    <Screen pad={false} style={{ paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, gap: s.xxl }}>
        <Image source={require('@/assets/brand/wordmark-raspberry.png')} style={{ width: 153, height: 28 }} contentFit="contain" accessibilityLabel="CookCan" />
        <Headline lead={t('home.lead')} poster={t('home.poster')} />
        <Pressable accessibilityRole="button" onPress={scan} style={{ backgroundColor: c.pink, borderRadius: r.xl, padding: s.xl, flexDirection: 'row', alignItems: 'center', gap: s.md }}>
          <View style={{ flex: 1, gap: s.sm }}>
            <Txt v="titleL">{t('home.scanTitle')}</Txt>
            <Txt v="bodyM">{t('home.scanBody')}</Txt>
            <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: s.sm, backgroundColor: c.surface, borderRadius: r.pill, paddingVertical: s.md, paddingStart: s.md, paddingEnd: s.lg, marginTop: s.sm }}>
              <Camera size={18} color={c.raspberry} strokeWidth={1.75} />
              <Txt v="labelM" color={c.raspberry}>{t('home.open')}</Txt>
            </View>
            {!pro ? <Txt v="caption">{t('home.left', { count: scansLeft })}</Txt> : null}
          </View>
          <Image source={require('@/assets/brand/mark.png')} style={{ width: 112, height: 112 }} contentFit="contain" />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/saved')} style={{ backgroundColor: c.sand, borderRadius: r.lg, padding: s.lg }}>
          <Row between>
            <Row gap={s.md}><Bookmark size={24} color={c.ink} strokeWidth={1.75} /><Txt v="label">{t('home.saved')}</Txt></Row>
            <Txt v="caption" color={c.muted}>{t('home.savedCount', { count: saved.length })}</Txt>
          </Row>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
