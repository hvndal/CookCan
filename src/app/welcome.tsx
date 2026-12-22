import { useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ArrowRight } from 'lucide-react-native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '@/lib/store';
import { GlassButton, Headline, Txt } from '@/ui/kit';
import { c, fixed, motion, s } from '@/ui/theme';

const ease = Easing.out(Easing.cubic);
const CREAM_SOFT = 'rgba(250,243,232,0.82)';

/**
 * Full-bleed entry: a looping stock clip (olive oil over burrata and tomatoes) under a warm wine gradient,
 * the logo revealed on top, then the headline and the way in. With Reduce Motion the clip stays on its poster frame.
 */
export default function Welcome() {
  const { t } = useTranslation();
  const { onboarded } = useStore();
  const calm = useReducedMotion();
  const { height } = useWindowDimensions();
  // The lockup shrinks on short phones (375x667) so the headline and both actions always fit.
  const logoW = Math.round(Math.min(250, Math.max(170, height * 0.3)));
  const player = useVideoPlayer(require('@/assets/video/welcome.mp4'), (p) => { p.loop = true; p.muted = true; p.playbackRate = 0.9; });
  useEffect(() => { if (calm) player.pause(); else player.play(); }, [calm, player]);
  // A soft chime as the logo appears. It follows the phone's silent switch, and browsers may block it; both are fine.
  const chime = useAudioPlayer(require('@/assets/sounds/chime.mp3'));
  useEffect(() => {
    const id = setTimeout(() => { if (Platform.OS === 'web') return; try { chime.volume = 0.6; Promise.resolve(chime.play()).catch(() => {}); } catch {} }, 350);
    return () => clearTimeout(id);
  }, [chime]);
  const rise = (i: number) => FadeInDown.delay(900 + i * motion.stagger).duration(motion.base + 100).easing(ease);
  return (
    <View style={{ flex: 1, backgroundColor: c.wine }}>
      <StatusBar style="light" />
      <Image source={require('@/assets/video/welcome-poster.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} accessible={false} />
      <LinearGradient colors={['rgba(43,16,22,0.72)', 'rgba(43,16,22,0.05)', 'rgba(43,16,22,0.5)', 'rgba(43,16,22,0.82)', 'rgba(43,16,22,0.96)']} locations={[0, 0.25, 0.5, 0.68, 1]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: s.xxl }} showsVerticalScrollIndicator={false} bounces={false}>
          <View style={{ alignItems: 'center', paddingTop: s.lg }}>
            <Animated.View entering={ZoomIn.duration(900).easing(ease)} style={{ width: logoW, aspectRatio: 1000 / 623 }}>
              <Animated.View entering={FadeIn.delay(300).duration(900)} style={{ flex: 1 }}>
                <Image source={require('@/assets/brand/logo-lockup-trim.png')} style={{ flex: 1 }} contentFit="contain" accessibilityLabel={t('welcome.logoLabel')} />
              </Animated.View>
            </Animated.View>
          </View>
          <View style={{ flex: 1, minHeight: s.xl }} />
          <View style={{ gap: height < 700 ? s.xl : s.xxl, paddingBottom: s.lg }}>
            <Animated.View entering={rise(0)}><Headline lead={t('welcome.lead')} poster={t('welcome.poster')} color={fixed.onPhoto} leadColor={CREAM_SOFT} size={height < 700 ? 38 : 44} /></Animated.View>
            <Animated.View entering={rise(1)}><Txt color={CREAM_SOFT}>{t('welcome.body')}</Txt></Animated.View>
            <Animated.View entering={rise(2)} style={{ gap: s.md }}>
              <GlassButton label={t('welcome.start')} onPress={() => router.push(onboarded ? '/sign-in' : '/onboarding')} right={<ArrowRight size={20} color={c.white} style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }} />} />
              <Pressable accessibilityRole="link" accessibilityLabel={`${t('welcome.have')} ${t('welcome.signIn')}`} onPress={() => router.push('/sign-in')} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Txt v="bodyM" center color={CREAM_SOFT}>{t('welcome.have')} <Txt v="bodyM" color={fixed.onPhoto} style={{ fontWeight: '700', textDecorationLine: 'underline' }}>{t('welcome.signIn')}</Txt></Txt>
              </Pressable>
            </Animated.View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
