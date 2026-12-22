import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { useFonts } from 'expo-font';
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  type ErrorBoundaryProps,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import '@/store/bill-store';
import '@/store/payment-store';
import { useLoadStatus } from '@/store/persistence';
import { brand, displayFont, useTheme } from '@/theme';

// Stay on the splash screen until saved data is loaded, so no screen can edit before then.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const theme = useTheme();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const [fontsLoaded, fontError] = useFonts({ [displayFont]: Baloo2_700Bold });
  const isDataLoading = useLoadStatus(
    ({ bill, payment }) => bill === 'loading' || payment === 'loading',
  );
  // A missing font is only cosmetic, so an error does not hold up the app.
  const isLoading = isDataLoading || !(fontsLoaded || fontError);

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  if (isLoading) return null;

  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.primary,
      background: theme.background,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          // A solid color also turns off the see-through header on iOS 26 and later.
          headerStyle: { backgroundColor: brand.leaf },
          headerTintColor: brand.onLeaf,
          headerTitleStyle: { fontFamily: displayFont, fontSize: 20 },
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
        }}>
        <Stack.Screen name="index" options={{ title: 'KKB', headerShown: false }} />
        <Stack.Screen name="payment" options={{ title: 'Payment QR' }} />
        <Stack.Screen name="bill/people" options={{ title: 'Barkada' }} />
        <Stack.Screen name="bill/items" options={{ title: 'Food' }} />
        <Stack.Screen name="bill/item/[id]" options={{ title: 'Item', presentation: 'modal' }} />
        <Stack.Screen name="bill/charges" options={{ title: 'Charges' }} />
        <Stack.Screen name="bill/summary" options={{ title: 'Summary' }} />
        <Stack.Screen name="bill/receipt" options={{ title: 'Share' }} />
        <Stack.Screen name="trip/[id]" options={{ title: 'Food trip' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Page not found' }} />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

/** Shown by Expo Router if a screen crashes. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  // A crash during startup would otherwise stay hidden behind the splash screen.
  useEffect(() => SplashScreen.hide(), []);

  return (
    <Screen>
      <EmptyState
        title="Something went wrong"
        message="Your bill is saved on this phone. Try again, or close and reopen the app."
      />
      <Button label="Try again" onPress={retry} />
    </Screen>
  );
}
