import { router, useLocalSearchParams } from 'expo-router';
import { Plus, Search } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';

import { useStore } from '@/lib/store';
import { IngredientTile, tileGap } from '@/ui/ingredients';
import { Button, Headline, IconBtn, Row, Screen, Txt } from '@/ui/kit';
import { c, r, s, shadow } from '@/ui/theme';

/** Typing fixes the camera's mistakes, and also works as a way in (from the scan screen) that skips the photo and costs no scan. */
export default function Fix() {
  const { t } = useTranslation();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const typed = from === 'scan';
  const { ingredients, removeIngredient, addIngredient } = useStore();
  const [text, setText] = useState('');
  const add = () => { addIngredient(text); setText(''); };
  return (
    <Screen pad={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: s.xxl, gap: s.xl }}>
          <View style={{ gap: s.sm }}>
            <Headline lead={t(typed ? 'fix.typeLead' : 'fix.lead')} poster={t(typed ? 'fix.typePoster' : 'fix.poster')} />
            <Txt v="bodyM" color={c.muted}>{t(typed ? 'fix.typeBody' : 'fix.body')}</Txt>
          </View>
          <Row gap={s.sm} style={{ backgroundColor: c.surface, borderRadius: r.xl, paddingStart: s.lg, paddingEnd: s.sm, minHeight: 56, ...shadow.card }}>
            <Search size={20} color={c.muted} />
            <TextInput value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" placeholder={t('fix.placeholder')} placeholderTextColor={c.muted} returnKeyType="done" autoFocus
              style={{ flex: 1, fontSize: 17, color: c.ink, paddingVertical: s.md }} accessibilityLabel={t('fix.placeholder')} />
            <IconBtn label={t('pick.add')} onPress={add}><Plus size={22} color={c.raspberry} /></IconBtn>
          </Row>
          {ingredients.length ? <View style={{ gap: s.md }}>
            <Txt v="title">{t('fix.yours')}</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tileGap }}>
              {ingredients.map((i, idx) => (
                <IngredientTile key={i.id} ing={i} index={idx} selected badge="x"
                  label={t('fix.remove', { name: i.name })} onPress={() => removeIngredient(i.id)} />
              ))}
            </View>
          </View> : null}
        </ScrollView>
        <View style={{ padding: s.xxl, paddingTop: s.md }}><Button label={t(typed ? 'pick.next' : 'fix.done')} disabled={typed && !ingredients.some((i) => i.selected)} onPress={() => (typed ? router.replace('/cook/pick') : router.back())} /></View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
