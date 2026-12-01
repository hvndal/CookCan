import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image as ImageIcon, Sparkles, X, Zap } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { detectIngredients, ServerRefusal } from '@/lib/ai';
import { useStore } from '@/lib/store';
import { Button, IconBtn, Row, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function Scan() {
  const { t, i18n } = useTranslation();
  const { set, scansUsed, pro, signOut } = useStore();
  const cam = useRef<CameraView>(null);
  const [permission, request] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState(false);
  const web = Platform.OS === 'web';

  async function analyse(uri: string | null) {
    setBusy(true);
    try {
      const { ingredients, usage } = await detectIngredients(uri, i18n.language);
      // The server's count is the truth when there is one; otherwise count on the phone.
      set({ photo: uri, ingredients, ...(usage ?? { scansUsed: pro ? scansUsed : scansUsed + 1 }) });
      router.replace('/cook/pick');
    } catch (e) {
      if (e instanceof ServerRefusal && e.status === 402) { if (e.usage) set(e.usage); router.replace('/unlock'); }
      else if (e instanceof ServerRefusal && e.status === 401) signOut();
      else Alert.alert(t('common.failed'));
    } finally { setBusy(false); }
  }
  async function shoot() {
    if (busy) return;
    const shot = web ? null : await cam.current?.takePictureAsync({ quality: 0.6 });
    analyse(shot?.uri ?? null);
  }
  async function pick() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!res.canceled) analyse(res.assets[0].uri);
  }

  if (!web && permission && !permission.granted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.cream, padding: s.xxl, justifyContent: 'center', gap: s.lg }}>
        <Txt v="titleL" center>{t('scan.allow')}</Txt>
        <Txt center color={c.muted}>{t('scan.allowBody')}</Txt>
        <Button label={t('scan.allow')} onPress={request} />
        <Button kind="outline" label={t('scan.photos')} onPress={pick} />
      </SafeAreaView>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      {web ? <Image source={require('@/assets/textures/fridge.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />
        : <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} />}
      <SafeAreaView style={{ flex: 1, padding: s.xl, justifyContent: 'space-between' }}>
        <Row between>
          <IconBtn glass label={t('common.close')} onPress={() => router.back()}><X size={22} color={c.white} /></IconBtn>
          <Txt v="label" color={c.white}>{t('scan.title')}</Txt>
          <IconBtn glass label="Flash" onPress={() => setTorch((v) => !v)}><Zap size={22} color={torch ? c.butter : c.white} /></IconBtn>
        </Row>
        <View style={{ alignItems: 'center' }}>
          <Row gap={s.sm} style={st.hint}>
            {busy ? <ActivityIndicator color={c.white} size="small" /> : <Sparkles size={16} color={c.white} />}
            <Txt v="labelS" color={c.white}>{busy ? t('scan.looking') : t('scan.hint')}</Txt>
          </Row>
        </View>
        <Row between style={{ paddingHorizontal: s.lg }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('scan.photos')} onPress={pick} style={{ alignItems: 'center', gap: s.sm, width: 64 }}>
            <View style={st.side}><ImageIcon size={24} color={c.white} /></View>
            <Txt v="labelS" color={c.white}>{t('scan.photos')}</Txt>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('scan.title')} onPress={shoot} style={st.shutter}><View style={st.shutterIn} /></Pressable>
          <View style={{ width: 64 }} />
        </Row>
      </SafeAreaView>
    </View>
  );
}
const st = StyleSheet.create({
  hint: { backgroundColor: 'rgba(30,18,20,0.55)', borderRadius: r.pill, paddingVertical: s.sm, paddingHorizontal: s.lg },
  side: { width: 52, height: 52, borderRadius: r.pill, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  shutter: { width: 84, height: 84, borderRadius: r.pill, borderWidth: 4, borderColor: c.white, alignItems: 'center', justifyContent: 'center' },
  shutterIn: { width: 66, height: 66, borderRadius: r.pill, backgroundColor: c.pink },
});
