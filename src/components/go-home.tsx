import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Closes every screen above home. Unlike Redirect, it does not stack a second home screen. */
export function GoHome() {
  const router = useRouter();
  useFocusEffect(useCallback(() => router.dismissTo('/'), [router]));
  return null;
}
