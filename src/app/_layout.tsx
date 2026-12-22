import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { useTheme } from '@/theme';

export default function RootLayout() {
  const theme = useTheme();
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
