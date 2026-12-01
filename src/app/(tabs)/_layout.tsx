import { Tabs } from 'expo-router';
import { Bookmark, ChefHat, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { c } from '@/ui/theme';

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.raspberry, tabBarInactiveTintColor: c.muted, sceneStyle: { backgroundColor: c.cream } }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.cook'), tabBarIcon: ({ color }) => <ChefHat size={22} color={color} strokeWidth={1.75} /> }} />
      <Tabs.Screen name="saved" options={{ title: t('tabs.saved'), tabBarIcon: ({ color }) => <Bookmark size={22} color={color} strokeWidth={1.75} /> }} />
      <Tabs.Screen name="you" options={{ title: t('tabs.you'), tabBarIcon: ({ color }) => <User size={22} color={color} strokeWidth={1.75} /> }} />
    </Tabs>
  );
}
