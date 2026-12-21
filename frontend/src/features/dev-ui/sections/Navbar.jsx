import { Navbar } from '@/features/navbar/Navbar';
import { NavItem } from '@/shared/ui/NavItem';

export const title = 'Navbar';

// Aktywny jest link, który prowadzi do otwartej strony
export function Preview() {
  return (
    <Navbar>
      <nav className="flex gap-6">
        <NavItem to="/dev/ui">Tablica</NavItem>
        <NavItem to="/">Archiwum</NavItem>
        <NavItem to="/">Członkowie</NavItem>
        <NavItem to="/">Statystyki</NavItem>
        <NavItem to="/">Panel admina</NavItem>
      </nav>
    </Navbar>
  );
}
