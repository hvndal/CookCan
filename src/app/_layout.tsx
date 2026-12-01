import { Anton_400Regular } from '@expo-google-fonts/anton';
import { CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import '@/i18n';
import { StoreProvider, useStore } from '@/lib/store';
import { c } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

function Routes() {
  const { ready, signedIn } = useStore();
  const [fonts] = useFonts({ Anton_400Regular, CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold });
  useEffect(() => { if (ready && fonts) SplashScreen.hideAsync(); }, [ready, fonts]);
  if (!ready || !fonts) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.cream } }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="cook/scan" options={{ animation: 'fade' }} />
        <Stack.Screen name="cook/pick" />
        <Stack.Screen name="cook/fix" options={{ presentation: 'modal' }} />
        <Stack.Screen name="cook/mood" />
        <Stack.Screen name="cook/results" />
        <Stack.Screen name="cook/recipe/[id]" />
        <Stack.Screen name="unlock" options={{ presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Routes />
    </StoreProvider>
  );
}
