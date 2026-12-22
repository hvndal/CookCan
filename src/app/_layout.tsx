import { SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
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
  const { ready, signedIn, pro } = useStore();
  const [fonts] = useFonts({ SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold });
  useEffect(() => { if (ready && fonts) SplashScreen.hideAsync(); }, [ready, fonts]);
  if (!ready || !fonts) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.cream } }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="sign-in" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.58, 0.94], sheetGrabberVisible: true, sheetCornerRadius: 32, contentStyle: { backgroundColor: c.cream } }} />
      </Stack.Protected>
      {/* Hard paywall: without a plan, the plan screen is the only one left open. */}
      <Stack.Protected guard={signedIn && pro}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="cook/scan" options={{ animation: 'fade' }} />
        <Stack.Screen name="cook/pick" />
        <Stack.Screen name="cook/fix" options={{ presentation: 'modal' }} />
        <Stack.Screen name="cook/mood" />
        <Stack.Screen name="cook/results" />
        <Stack.Screen name="cook/recipe/[id]" />
        <Stack.Screen name="cook/cooking" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="list" options={{ presentation: 'modal' }} />
        <Stack.Screen name="preferences" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="unlock" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Screen name="legal/[doc]" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="auto" />
      <Routes />
    </StoreProvider>
  );
}
