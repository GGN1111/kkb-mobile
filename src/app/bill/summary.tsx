import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function SummaryScreen() {
  return (
    <Screen description="What each person owes.">
      <LinkButton href="/bill/receipt" label="Next: Receipt card" />
    </Screen>
  );
}
