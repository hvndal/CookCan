import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check, ChevronLeft, Clock, Flame, Heart, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Headline, IconBtn, Row, Tag, Txt } from '@/ui/kit';
import { c, r, s } from '@/ui/theme';

export default function RecipeScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipes, saved, toggleSaved, cuisine, diets } = useStore();
  const inset = useSafeAreaInsets();
  const x = recipes.find((q) => q.id === id);
  if (!x) return null;
  const isSaved = saved.includes(x.id);
  const stat = (Icon: typeof Clock, value: string, label: string) => (
    <View style={{ flex: 1, gap: 4, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: r.md, padding: s.md }}>
      <Icon size={20} color={c.raspberry} strokeWidth={1.75} /><Txt v="label">{value}</Txt><Txt v="caption" color={c.muted}>{label}</Txt>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: inset.bottom + s.xxl }}>
        <View style={{ height: 330, borderBottomLeftRadius: r.xl, borderBottomRightRadius: r.xl, overflow: 'hidden' }}>
          <Image source={TEXTURES[x.texture]} style={{ flex: 1 }} contentFit="cover" />
          <LinearGradient colors={['rgba(26,13,13,0.6)', 'rgba(26,13,13,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 140 }} />
          <Row between style={{ position: 'absolute', top: inset.top + s.sm, left: s.xxl, right: s.xxl }}>
            <IconBtn label={t('common.back')} onPress={() => router.back()}><ChevronLeft size={22} color={c.ink} /></IconBtn>
            <IconBtn label={t('common.save')} onPress={() => toggleSaved(x.id)}><Heart size={22} color={isSaved ? c.raspberry : c.ink} fill={isSaved ? c.raspberry : 'none'} /></IconBtn>
          </Row>
        </View>
        <View style={{ padding: s.xxl, gap: s.xl }}>
          <View style={{ gap: s.md }}>
            <Headline poster={x.title} color={c.ink} />
            <Row wrap>
              <Tag label={t(`cuisine.${cuisine}`)} />
              {diets.map((d) => <Tag key={d} label={t(`diet.${d}`)} />)}
              {x.missing ? <Tag label={t('results.addItem', { item: x.missing })} /> : <Tag tone="herb" label={t('results.readyNote')} />}
            </Row>
          </View>
          <Row gap={s.sm} style={{ alignItems: 'stretch' }}>
            {stat(Clock, `${x.minutes} min`, t('recipe.total'))}{stat(Users, String(x.servings), t('recipe.servings'))}{stat(Flame, String(x.kcal), t('recipe.kcal'))}
          </Row>
          <Txt v="caption" color={c.muted}>{t('recipe.per', { macros: x.macros })}</Txt>
          <View style={{ gap: s.md }}>
            <Txt v="eyebrow">{t('recipe.ingredients')}</Txt>
            {x.ingredients.map(([name, amount]) => (
              <Row key={name} between>
                <Row gap={s.md} style={{ flex: 1 }}>
                  <View style={{ width: 24, height: 24, borderRadius: r.pill, backgroundColor: c.herbTint, alignItems: 'center', justifyContent: 'center' }}><Check size={14} color={c.herbDeep} /></View>
                  <Txt style={{ flex: 1 }}>{name}</Txt>
                </Row>
                <Txt v="bodyM" color={c.muted}>{amount}</Txt>
              </Row>
            ))}
          </View>
          <View style={{ gap: s.lg }}>
            <Txt v="eyebrow">{t('recipe.method')}</Txt>
            {x.steps.map((step, i) => (
              <Row key={step} gap={s.md} style={{ alignItems: 'flex-start' }}>
                <Txt v="titleL" color={c.raspberry} style={{ width: 32 }}>{i + 1}</Txt>
                <Txt style={{ flex: 1 }}>{step}</Txt>
              </Row>
            ))}
          </View>
          <Txt v="caption" color={c.muted}>{t('recipe.disclaimer')}</Txt>
        </View>
      </ScrollView>
    </View>
  );
}
