import { useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, Pressable, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Button, Headline, Screen, Txt } from '@/ui/kit';
import { c, motion, r, s } from '@/ui/theme';

const ease = Easing.out(Easing.cubic);

/** Cream page; the logo sits on its own pink card and is revealed, then the words rise in. */
export default function Welcome() {
  const { t } = useTranslation();
  // A soft chime as the logo appears. It follows the phone's silent switch, and browsers may block it; both are fine.
  const chime = useAudioPlayer(require('@/assets/sounds/chime.mp3'));
  useEffect(() => {
    const id = setTimeout(() => { try { chime.volume = 0.6; chime.play(); } catch {} }, 350);
    return () => clearTimeout(id);
  }, [chime]);
  const rise = (i: number) => FadeInDown.delay(700 + i * motion.stagger).duration(motion.base).easing(ease);
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View entering={ZoomIn.duration(600).easing(ease)} style={{ width: '100%', aspectRatio: 1, maxWidth: 320, borderRadius: r.xl, overflow: 'hidden', backgroundColor: c.pink, boxShadow: '0 18px 40px rgba(94,18,41,0.18)' }}>
          <Animated.View entering={FadeIn.delay(350).duration(700)} style={{ flex: 1 }}>
            <Image source={require('@/assets/brand/logo-1024.png')} style={{ flex: 1 }} contentFit="cover" accessibilityLabel="CookCan. Scan. Select. Savor." />
          </Animated.View>
        </Animated.View>
      </View>
      <View style={{ gap: s.xxl, paddingBottom: s.lg }}>
        <Animated.View entering={rise(0)}><Headline center lead={t('welcome.lead')} poster={t('welcome.poster')} /></Animated.View>
        <Animated.View entering={rise(1)}><Txt center color={c.muted}>{t('welcome.body')}</Txt></Animated.View>
        <Animated.View entering={rise(2)} style={{ gap: s.lg }}>
          <Button label={t('welcome.start')} onPress={() => router.push('/sign-in')} right={<ArrowRight size={20} color={c.white} style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }} />} />
          <Pressable accessibilityRole="link" onPress={() => router.push('/sign-in')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Txt v="bodyM" center color={c.muted}>{t('welcome.have')} <Txt v="bodyM" color={c.raspberry} style={{ fontWeight: '600' }}>{t('welcome.signIn')}</Txt></Txt>
          </Pressable>
        </Animated.View>
      </View>
    </Screen>
  );
}
