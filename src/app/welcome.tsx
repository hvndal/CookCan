import { useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ArrowRight } from 'lucide-react-native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Headline, Txt } from '@/ui/kit';
import { c, motion, s, shadow } from '@/ui/theme';

const ease = Easing.out(Easing.cubic);
const CREAM_SOFT = 'rgba(250,243,232,0.82)';

/**
 * Full-bleed entry: a looping stock clip (olive oil over burrata and tomatoes) under a warm wine gradient,
 * the logo revealed on top, then the headline and the way in. With Reduce Motion the clip stays on its poster frame.
 */
export default function Welcome() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const player = useVideoPlayer(require('@/assets/video/welcome.mp4'), (p) => { p.loop = true; p.muted = true; p.playbackRate = 0.9; });
  useEffect(() => { if (calm) player.pause(); else player.play(); }, [calm, player]);
  // A soft chime as the logo appears. It follows the phone's silent switch, and browsers may block it; both are fine.
  const chime = useAudioPlayer(require('@/assets/sounds/chime.mp3'));
  useEffect(() => {
    const id = setTimeout(() => { try { chime.volume = 0.6; chime.play(); } catch {} }, 350);
    return () => clearTimeout(id);
  }, [chime]);
  const rise = (i: number) => FadeInDown.delay(900 + i * motion.stagger).duration(motion.base + 100).easing(ease);
  return (
    <View style={{ flex: 1, backgroundColor: c.wine }}>
      <StatusBar style="light" />
      <Image source={require('@/assets/video/welcome-poster.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} accessible={false} />
      <LinearGradient colors={['rgba(43,16,22,0.55)', 'rgba(43,16,22,0.05)', 'rgba(43,16,22,0.55)', 'rgba(43,16,22,0.94)']} locations={[0, 0.25, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: s.xxl }}>
          <View style={{ alignItems: 'center', paddingTop: s.lg }}>
            <Animated.View entering={ZoomIn.duration(700).easing(ease)} style={[shadow.lift, { width: 92, height: 92, borderRadius: 26, overflow: 'hidden' }]}>
              <Animated.View entering={FadeIn.delay(350).duration(700)} style={{ flex: 1 }}>
                <Image source={require('@/assets/brand/logo-1024.png')} style={{ flex: 1 }} contentFit="cover" accessibilityLabel="CookCan. Scan. Select. Savor." />
              </Animated.View>
            </Animated.View>
          </View>
          <View style={{ flex: 1 }} />
          <View style={{ gap: s.xxl, paddingBottom: s.lg }}>
            <Animated.View entering={rise(0)}><Headline lead={t('welcome.lead')} poster={t('welcome.poster')} color={c.cream} leadColor={CREAM_SOFT} size={44} /></Animated.View>
            <Animated.View entering={rise(1)}><Txt color={CREAM_SOFT}>{t('welcome.body')}</Txt></Animated.View>
            <Animated.View entering={rise(2)} style={{ gap: s.md }}>
              <Button label={t('welcome.start')} onPress={() => router.push('/sign-in')} right={<ArrowRight size={20} color={c.white} style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }} />} />
              <Pressable accessibilityRole="link" onPress={() => router.push('/sign-in')} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Txt v="bodyM" center color={CREAM_SOFT}>{t('welcome.have')} <Txt v="bodyM" color={c.cream} style={{ fontWeight: '700', textDecorationLine: 'underline' }}>{t('welcome.signIn')}</Txt></Txt>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
