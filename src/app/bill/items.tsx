import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function ItemsScreen() {
  return (
    <Screen description="What did everyone order?">
      <LinkButton href="/bill/item/new" label="Add item" variant="secondary" />
      <LinkButton href="/bill/charges" label="Next: Charges" />
    </Screen>
  );
}
