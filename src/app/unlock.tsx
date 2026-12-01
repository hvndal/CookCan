import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Bookmark, Check, Globe, Infinity as InfinityIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';

import { PRICE } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Button, Headline, Row, Screen, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function Unlock() {
  const { t } = useTranslation();
  const { set } = useStore();
  const [plan, setPlan] = useState<'once' | 'monthly'>('once');
  // Real purchases arrive with StoreKit; for now the button unlocks Pro on this device.
  const buy = () => { set({ pro: true }); router.back(); };
  const card = (k: 'once' | 'monthly') => {
    const on = plan === k;
    return (
      <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setPlan(k)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, backgroundColor: c.surface, borderRadius: r.lg, padding: s.lg, borderWidth: on ? 2 : 1, borderColor: on ? c.raspberry : c.line }}>
        <View style={{ width: 24, height: 24, borderRadius: r.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.raspberry : c.surface, borderWidth: on ? 0 : 1.5, borderColor: c.muted }}>{on ? <Check size={14} color={c.white} /> : null}</View>
        <View style={{ flex: 1, gap: 4 }}>
          <Row><Txt v="label">{t(`unlock.${k}`)}</Txt>{k === 'once' ? <View style={{ backgroundColor: c.butter, borderRadius: r.pill, paddingHorizontal: 8, paddingVertical: 2 }}><Txt v="labelS">{t('unlock.best')}</Txt></View> : null}</Row>
          <Txt v="caption" color={c.muted}>{t(`unlock.${k}Note`)}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end' }}><Txt v="titleL">{PRICE[k]}</Txt><Txt v="caption" color={c.muted}>{t(`unlock.${k}Per`)}</Txt></View>
      </Pressable>
    );
  };
  const benefit = (Icon: typeof Globe, label: string) => (
    <Row gap={s.md}><View style={{ width: 36, height: 36, borderRadius: r.pill, backgroundColor: c.herbTint, alignItems: 'center', justifyContent: 'center' }}><Icon size={18} color={c.herbDeep} /></View><Txt v="labelM" style={{ flex: 1 }}>{label}</Txt></Row>
  );
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, gap: s.xl }}>
        <View style={{ alignItems: 'center', gap: s.lg }}>
          <View style={{ width: 96, height: 96, borderRadius: r.lg, backgroundColor: c.pink, alignItems: 'center', justifyContent: 'center' }}><Image source={require('@/assets/brand/mark.png')} style={{ width: 84, height: 84 }} contentFit="contain" /></View>
          <Headline center lead={t('unlock.lead')} poster={t('unlock.poster')} />
          <Txt v="bodyM" center color={c.muted}>{t('unlock.body')}</Txt>
        </View>
        <View style={{ gap: s.md }}>{benefit(InfinityIcon, t('unlock.b1'))}{benefit(Globe, t('unlock.b2'))}{benefit(Bookmark, t('unlock.b3'))}</View>
        <View accessibilityRole="radiogroup" style={{ gap: s.md }}>{card('once')}{card('monthly')}</View>
        <Button label={plan === 'once' ? t('unlock.cta', { price: PRICE.once }) : t('unlock.ctaMonthly', { price: PRICE.monthly })} onPress={buy} />
        <Row gap={s.lg} style={{ justifyContent: 'center' }}>
          <Txt v="caption" color={c.muted}>{t('unlock.restore')}</Txt><Txt v="caption" color={c.muted}>{t('unlock.terms')}</Txt><Txt v="caption" color={c.muted}>{t('unlock.privacy')}</Txt>
        </Row>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 44, justifyContent: 'center' }}><Txt v="labelM" center color={c.muted}>{t('unlock.later')}</Txt></Pressable>
      </ScrollView>
    </Screen>
  );
}
