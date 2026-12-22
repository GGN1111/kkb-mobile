import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function PeopleScreen() {
  return (
    <Screen description="Who is splitting this bill?">
      <LinkButton href="/bill/items" label="Next: Items" />
    </Screen>
  );
}
