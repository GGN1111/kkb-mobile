import { Link, type Href } from 'expo-router';

import { Button } from './button';

type Props = { href: Href; label: string; variant?: 'primary' | 'secondary' };

export function LinkButton({ href, label, variant }: Props) {
  return (
    <Link href={href} asChild>
      <Button label={label} variant={variant} />
    </Link>
  );
}
