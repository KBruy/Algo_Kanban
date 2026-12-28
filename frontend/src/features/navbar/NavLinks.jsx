import { NavItem } from '@/shared/ui/NavItem';

export function NavLinks({ isAdmin }) {
  return (
    <nav className="flex flex-wrap justify-center gap-x-6">
      <NavItem to="/">Tablica</NavItem>
      <NavItem to="/archive">Archiwum</NavItem>
      <NavItem to="/members">Członkowie</NavItem>
      <NavItem to="/stats">Statystyki</NavItem>
      {isAdmin && <NavItem to="/admin">Panel admina</NavItem>}
    </nav>
  );
}
