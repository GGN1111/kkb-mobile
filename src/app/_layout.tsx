import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import '@/store/bill-store';
import '@/store/payment-store';
import { useLoadStatus } from '@/store/persistence';
import { useTheme } from '@/theme';

// Stay on the splash screen until saved data is loaded, so no screen can edit before then.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const theme = useTheme();
  const isLoading = useLoadStatus(
    ({ bill, payment }) => bill === 'loading' || payment === 'loading',
  );

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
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

  if (isLoading) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'KKB' }} />
        <Stack.Screen name="payment" options={{ title: 'Payment QR' }} />
        <Stack.Screen name="bill/people" options={{ title: 'People' }} />
        <Stack.Screen name="bill/items" options={{ title: 'Items' }} />
        <Stack.Screen name="bill/item/[id]" options={{ title: 'Item', presentation: 'modal' }} />
        <Stack.Screen name="bill/charges" options={{ title: 'Charges' }} />
        <Stack.Screen name="bill/summary" options={{ title: 'Summary' }} />
        <Stack.Screen name="bill/receipt" options={{ title: 'Receipt card' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
