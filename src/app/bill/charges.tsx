import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function ChargesScreen() {
  return (
    <Screen description="VAT, service charge, and the receipt total.">
      <LinkButton href="/bill/summary" label="Next: Summary" />
    </Screen>
  );
}
