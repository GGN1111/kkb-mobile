import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function HomeScreen() {
  return (
    <Screen description="Split a restaurant bill fairly, down to the centavo.">
      <LinkButton href="/bill/people" label="Start a bill" />
      <LinkButton href="/payment" label="Payment QR" variant="secondary" />
    </Screen>
  );
}
