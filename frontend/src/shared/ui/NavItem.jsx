import { NavLink } from 'react-router';

import { GrowLine } from '@/shared/animations/GrowLine';

// NavLink sam ustawia aria-current, gdy jesteśmy na tej podstronie
export function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className="group relative py-1 font-medium whitespace-nowrap outline-none"
    >
      {children}
      <GrowLine />
    </NavLink>
  );
}
