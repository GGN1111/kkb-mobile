import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { formatPesos, type Centavos } from '@/lib/money';

import { AppText } from './app-text';

/** Lets a closing screen get out of the way first. */
const DELAY_MS = 250;
const DURATION_MS = 500;

/** An amount that counts to its new value. Screen readers always get the real value. */
export function CountingAmount({ value }: { value: Centavos }) {
  const isMotionReduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const latest = useRef(value);

  useEffect(() => {
    const from = latest.current;
    if (from === value) return;
    const start = Date.now() + DELAY_MS;
    let frame = requestAnimationFrame(function step() {
      const progress = Math.min(Math.max((Date.now() - start) / DURATION_MS, 0), 1);
      const eased = 1 - (1 - progress) ** 3;
      latest.current = Math.round(from + (value - from) * eased);
      setShown(latest.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <AppText variant="amount" accessibilityLabel={formatPesos(value)}>
      {formatPesos(isMotionReduced ? value : shown)}
    </AppText>
  );
}
