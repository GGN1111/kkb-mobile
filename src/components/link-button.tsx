import { Link, type Href } from 'expo-router';
import type { ComponentProps } from 'react';

import { Button } from './button';

type Props = { href: Href } & Pick<ComponentProps<typeof Button>, 'label' | 'variant' | 'plus'>;

export function LinkButton({ href, ...buttonProps }: Props) {
  return (
    <Link href={href} asChild>
      <Button {...buttonProps} />
    </Link>
  );
}
