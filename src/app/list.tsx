import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Check, Plus, Share as ShareIcon, ShoppingBasket, X } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { useStore } from '@/lib/store';
import { Button, Headline, IconBtn, Row, Screen, Txt } from '@/ui/kit';
import { c, motion, r, s, shadow } from '@/ui/theme';

/** What to pick up at the shop. Recipes add their missing ingredient with one tap; anything else can be typed. */
export default function ShoppingList() {
  const { t } = useTranslation();
  const calm = useReducedMotion();
  const { list, addToList, toggleListItem, clearDone } = useStore();
  const [text, setText] = useState('');
  const add = () => { addToList(text.split(/[,\n\u3001\uFF0C]+/)); setText(''); };
  const left = list.filter((x) => !x.done);
  const sorted = [...left, ...list.filter((x) => x.done)];
  return (
    <Screen pad={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Row between style={{ paddingHorizontal: s.xxl, paddingTop: s.md, minHeight: 56 }}>
          <IconBtn label={t('common.close')} onPress={() => router.back()}><X size={22} color={c.ink} /></IconBtn>
          {left.length ? <IconBtn label={t('common.share')} onPress={() => { Share.share({ message: left.map((x) => `• ${x.name}`).join('\n') }).catch(() => {}); }}><ShareIcon size={20} color={c.ink} /></IconBtn> : null}
        </Row>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, padding: s.xxl, paddingTop: s.lg, gap: s.xl }}>
          <View style={{ gap: 2 }}>
            <Headline poster={t('list.title')} />
            {left.length ? <Txt v="bodyM" color={c.muted}>{t('list.count', { count: left.length })}</Txt> : null}
          </View>
          <Row gap={s.sm} style={{ backgroundColor: c.surface, borderRadius: r.xl, paddingStart: s.lg, paddingEnd: s.sm, minHeight: 56, ...shadow.card }}>
            <TextInput value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" placeholder={t('list.add')} placeholderTextColor={c.muted} returnKeyType="done"
              style={{ flex: 1, minWidth: 0, fontSize: 17, color: c.ink, paddingVertical: s.md }} accessibilityLabel={t('list.add')} />
            <IconBtn label={t('list.add')} onPress={add}><Plus size={22} color={c.raspberry} /></IconBtn>
          </Row>
          {sorted.length ? (
            <View style={[shadow.card, { backgroundColor: c.surface, borderRadius: r.lg, paddingHorizontal: s.lg }]}>
              {sorted.map((x, i) => (
                <Animated.View key={x.id} entering={calm ? undefined : FadeInDown.duration(motion.base)} exiting={calm ? undefined : FadeOut.duration(150)} layout={calm ? undefined : LinearTransition.springify().damping(18)}>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: x.done }} accessibilityLabel={x.name} onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync().catch(() => {}); toggleListItem(x.id); }}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: s.md, minHeight: 56, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: x.done ? 0 : 1.75, borderColor: c.muted, backgroundColor: x.done ? '#55633F' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{x.done ? <Check size={16} color="#FFFFFF" strokeWidth={3} /> : null}</View>
                    <Txt style={{ flex: 1, textDecorationLine: x.done ? 'line-through' : 'none' }} color={x.done ? c.muted : c.ink}>{x.name}</Txt>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: s.lg, paddingVertical: s.xxxl }}>
              <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.herbTint, alignItems: 'center', justifyContent: 'center' }}><ShoppingBasket size={40} color={c.herbDeep} strokeWidth={1.5} /></View>
              <View style={{ gap: s.xs, maxWidth: 300 }}><Txt v="titleL" center>{t('list.empty')}</Txt><Txt center color={c.muted}>{t('list.emptyBody')}</Txt></View>
            </View>
          )}
          {sorted.some((x) => x.done) ? <Button kind="light" label={t('list.clear')} onPress={clearDone} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
