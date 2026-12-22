import { EmptyState } from '@/components/empty-state';
import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';

export default function NotFoundScreen() {
  return (
    <Screen>
      <EmptyState title="Nothing on this plate" message="This page does not exist." />
      <LinkButton href="/" label="Go home" />
    </Screen>
  );
}
