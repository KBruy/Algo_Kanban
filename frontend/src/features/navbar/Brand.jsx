import { Link } from 'react-router';

import { AppTitle } from '@/shared/ui/AppTitle';
import { Logo } from '@/shared/ui/Logo';

export function Brand() {
  return (
    <Link
      to="/"
      className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <Logo />
      <AppTitle />
    </Link>
  );
}
