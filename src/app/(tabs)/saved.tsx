import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';

import { TEXTURES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Headline, RecipeCard, Screen, Txt } from '@/ui/kit';
import { c, s } from '@/ui/theme';

export default function Saved() {
  const { t } = useTranslation();
  const { recipes, saved, toggleSaved } = useStore();
  const list = recipes.filter((x) => saved.includes(x.id));
  return (
    <Screen pad={false}>
      <ScrollView contentContainerStyle={{ padding: s.xxl, gap: s.lg }}>
        <Headline poster={t('home.saved')} />
        {list.length === 0 ? <Txt color={c.muted}>{t('home.empty')}</Txt> : null}
        {list.map((x) => (
          <RecipeCard key={x.id} title={x.title} minutes={x.minutes} kcal={x.kcal} image={TEXTURES[x.texture]} ready={!x.missing} saved
            note={x.missing ? t('results.addItem', { item: x.missing }) : t('results.readyNote')} onSave={() => toggleSaved(x.id)} onPress={() => router.push(`/cook/recipe/${x.id}`)} />
        ))}
      </ScrollView>
    </Screen>
  );
}
