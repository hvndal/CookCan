import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronRight, CreditCard, FileText, Globe, LogOut, type LucideIcon, Mail, RotateCcw, ShieldCheck, ShoppingBasket, SlidersHorizontal, Sparkles, Trash2, UserRound } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, type ColorValue, I18nManager, Linking, Platform, Pressable, ScrollView, View } from 'react-native';

import { loadPrices, manage, restore } from '@/lib/billing';
import { FREE_SCANS, SUPPORT_EMAIL, TIERS } from '@/lib/data';
import { useStore } from '@/lib/store';
import { useSettled, YouSkeleton } from '@/ui/skeleton';
import { supabase } from '@/lib/supabase';
import { Button, Headline, Screen, Txt } from '@/ui/kit';
import { c, s, shadow } from '@/ui/theme';

type Tone = 'blush' | 'herb' | 'sand';
const TONE: Record<Tone, { bg: ColorValue; fg: ColorValue }> = {
  blush: { bg: c.blush, fg: c.raspberry },
  herb: { bg: c.herbTint, fg: c.herbDeep },
  sand: { bg: c.sand, fg: c.ink },
};

/** One rounded 20 pt inset group, like Settings on iOS but warmer. */
function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={{ gap: s.sm }}>
      {title ? <Txt v="labelS" color={c.muted} style={{ paddingHorizontal: s.lg }} accessibilityRole="header">{title}</Txt> : null}
      <View style={[shadow.card, { backgroundColor: c.surface, borderRadius: 20, overflow: 'hidden' }]}>{children}</View>
    </View>
  );
}

function Item({ Icon, tone = 'sand', label, note, value, onPress, last, danger, chevron = true }: {
  Icon: LucideIcon; tone?: Tone; label: string; note?: string; value?: string; onPress?: () => void; last?: boolean; danger?: boolean; chevron?: boolean;
}) {
  const col = TONE[tone];
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, minHeight: 56, paddingVertical: s.md, paddingHorizontal: s.lg }}>
      <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: col.bg, alignItems: 'center', justifyContent: 'center' }}><Icon size={18} color={col.fg} strokeWidth={1.9} /></View>
      <View style={{ flex: 1 }}>
        <Txt v="body" color={danger ? c.raspberry : c.ink}>{label}</Txt>
        {note ? <Txt v="caption" color={c.muted}>{note}</Txt> : null}
      </View>
      {value ? <Txt v="bodyM" color={c.muted} style={{ flexShrink: 1, maxWidth: '40%' }} numberOfLines={1}>{value}</Txt> : null}
      {onPress && chevron ? <ChevronRight size={18} color={c.muted} style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined} /> : null}
    </View>
  );
  return (
    <View>
      {onPress ? (
        <Pressable accessibilityRole="button" accessibilityLabel={[label, value, note].filter(Boolean).join(', ')}
          onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync(); onPress(); }}
          style={({ pressed }) => ({ backgroundColor: pressed ? c.sand : 'transparent' })}>{body}</Pressable>
      ) : <View accessible accessibilityLabel={[label, value, note].filter(Boolean).join(', ')}>{body}</View>}
      {!last ? <View style={{ height: 1, backgroundColor: c.line, marginStart: 32 + s.md + s.lg }} /> : null}
    </View>
  );
}

export default function You() {
  const { t, i18n } = useTranslation();
  const { pro, tier, signedIn, scansLeft, signOut, wipe, refresh, list } = useStore();
  const [from, setFrom] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (!pro) loadPrices().then((x) => { if (live && x) setFrom(x.cook.yearly.perMonth); });
    supabase?.auth.getSession().then(({ data }) => { if (live) setEmail(data.session?.user.email ?? null); }).catch(() => {});
    return () => { live = false; };
  }, [pro, signedIn]);
  const bringBack = async () => {
    const out = await restore();
    if (out === 'done') await refresh();
    Alert.alert(t(out === 'done' ? 'unlock.restored' : out === 'none' ? 'unlock.nothing' : out === 'claimed' ? 'unlock.claimed' : 'unlock.notYetTitle'), out === 'unavailable' ? t('unlock.notYetBody') : undefined);
  };
  /** The language's own name ("Deutsch"), not its tag; falls back to the tag where Intl.DisplayNames is missing. */
  const langName = (() => {
    try { const n = new Intl.DisplayNames([i18n.language], { type: 'language' }).of(i18n.language); return n ? n.charAt(0).toLocaleUpperCase(i18n.language) + n.slice(1) : i18n.language; }
    catch { return i18n.language; }
  })();
  const used = Math.min(FREE_SCANS, FREE_SCANS - scansLeft);
  const left = list.filter((x) => !x.done).length;
  const settled = useSettled();
  const erase = () => Alert.alert(t('you.delete'), t('you.deleteBody'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('you.delete'), style: 'destructive', onPress: async () => {
      try {
        const out = await supabase?.rpc('delete_account');
        if (out?.error) Alert.alert(t('common.failed')); else wipe();
      } catch { Alert.alert(t('common.failed')); }
    } },
  ]);
  if (!settled) return (<Screen pad={false}><ScrollView scrollEnabled={false} contentContainerStyle={{ padding: s.xxl }}><YouSkeleton /></ScrollView></Screen>);
  return (
    <Screen pad={false}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: s.xxl, gap: s.xl }}>
        <Headline poster={t('you.title')} />

        <Group title={t('you.subscription')}>
          {pro ? (
            <>
              <Item Icon={Sparkles} tone="herb" label={tier ? `CookCan ${TIERS[tier].name}` : t('you.proActive')} note={tier && TIERS[tier].scans !== null ? t('you.monthLeft', { n: scansLeft }) : t('unlock.unlimitedScans')} chevron={false} />
              <Item Icon={RotateCcw} label={t('you.changePlan')} onPress={() => router.push('/unlock')} />
              <Item Icon={CreditCard} label={t('you.manage')} onPress={manage} last />
            </>
          ) : (
            <View style={{ padding: s.lg, gap: s.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: s.md }}>
                <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: c.blush, alignItems: 'center', justifyContent: 'center' }}><Sparkles size={18} color={c.raspberry} strokeWidth={1.9} /></View>
                <View style={{ flex: 1 }}>
                  <Txt v="body">{t('you.free')}</Txt>
                  <Txt v="caption" color={c.muted}>{t('you.scansLeft', { count: scansLeft })}</Txt>
                </View>
              </View>
              <View accessible accessibilityRole="progressbar" accessibilityLabel={t('you.scansUsed', { used, total: FREE_SCANS })} accessibilityValue={{ min: 0, max: FREE_SCANS, now: used }}
                style={{ height: 8, borderRadius: 4, backgroundColor: c.sand, overflow: 'hidden' }}>
                <View style={{ width: `${(used / FREE_SCANS) * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.raspberry }} />
              </View>
              {from ? <Txt v="caption" color={c.muted}>{t('you.upgradeNote', { price: from })}</Txt> : null}
              <Button label={t('you.upgrade')} onPress={() => router.push('/unlock')} />
              <Pressable accessibilityRole="button" onPress={bringBack} style={{ minHeight: 44, justifyContent: 'center' }}><Txt v="labelM" center color={c.muted}>{t('unlock.restore')}</Txt></Pressable>
            </View>
          )}
        </Group>

        <Group title={t('you.preferences')}>
          <Item Icon={SlidersHorizontal} tone="herb" label={t('you.preferences')} note={t('you.usual')} onPress={() => router.push('/preferences')} />
          <Item Icon={ShoppingBasket} tone="blush" label={t('list.title')} value={left ? String(left) : undefined} onPress={() => router.push('/list')} last />
        </Group>

        <Group title={t('you.account')}>
          <Item Icon={UserRound} tone="blush" label={t('you.signedIn')} note={email && !email.endsWith('privaterelay.appleid.com') ? email : undefined} chevron={false} />
          <Item Icon={Globe} label={t('you.language')} note={t('you.languageNote')} value={langName} onPress={() => Linking.openSettings().catch(() => {})} last />
        </Group>

        <Group title={t('you.help')}>
          {SUPPORT_EMAIL ? <Item Icon={Mail} label={t('you.contact')} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=CookCan`).catch(() => {})} /> : null}
          <Item Icon={ShieldCheck} label={t('you.privacyRow')} onPress={() => router.push('/legal/privacy')} />
          <Item Icon={FileText} label={t('you.termsRow')} onPress={() => router.push('/legal/terms')} last />
        </Group>

        <Group title={t('you.dangerZone')}>
          <Item Icon={LogOut} label={t('you.signOut')} onPress={signOut} />
          <Item Icon={Trash2} tone="blush" danger label={t('you.delete')} onPress={erase} last chevron={false} />
        </Group>
      </ScrollView>
    </Screen>
  );
}
