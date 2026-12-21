import { NavLink } from 'react-router';

// NavLink sam ustawia aria-current, gdy jesteśmy na tej podstronie
export function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className="border-b-2 border-transparent py-1 font-medium whitespace-nowrap transition-colors hover:border-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent aria-[current=page]:border-foreground"
    >
      {children}
    </NavLink>
  );
}
