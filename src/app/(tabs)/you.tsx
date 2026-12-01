import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Pressable, View } from 'react-native';

import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { Button, Headline, Row, Screen, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function You() {
  const { t, i18n } = useTranslation();
  const { pro, signOut } = useStore();
  const erase = () => Alert.alert(t('you.delete'), undefined, [
    { text: t('common.back'), style: 'cancel' },
    { text: t('you.delete'), style: 'destructive', onPress: async () => {
      const out = await supabase?.rpc('delete_account');
      if (out?.error) Alert.alert(t('common.failed')); else signOut();
    } },
  ]);
  return (
    <Screen>
      <View style={{ flex: 1, gap: s.xxl, paddingTop: s.xxl }}>
        <Headline poster={t('you.title')} />
        <View style={{ backgroundColor: c.surface, borderRadius: r.lg, borderWidth: 1, borderColor: c.line, padding: s.lg, gap: s.lg }}>
          <Row between><Txt>{t('you.plan')}</Txt><Txt v="label" color={pro ? c.herb : c.muted}>{pro ? t('you.pro') : t('you.free')}</Txt></Row>
          <Row between><View><Txt>{t('you.language')}</Txt><Txt v="caption" color={c.muted}>{t('you.languageNote')}</Txt></View><Txt v="label" color={c.muted}>{i18n.language}</Txt></Row>
        </View>
        {!pro ? <Button label={t('unlock.poster')} onPress={() => router.push('/unlock')} /> : null}
        <Button kind="outline" label={t('you.language')} onPress={() => Linking.openSettings()} />
      </View>
      <View style={{ gap: s.md, paddingBottom: s.lg }}>
        <Button kind="outline" label={t('you.signOut')} onPress={signOut} />
        <Pressable accessibilityRole="button" onPress={erase} style={{ minHeight: 44, justifyContent: 'center' }}><Txt v="caption" center color={c.muted}>{t('you.delete')}</Txt></Pressable>
      </View>
    </Screen>
  );
}
