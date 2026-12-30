import { Brand } from '@/features/navbar/Brand';
import { LogoutButton } from '@/features/navbar/LogoutButton';
import { Navbar } from '@/features/navbar/Navbar';
import { NavLinks } from '@/features/navbar/NavLinks';
import { Avatar } from '@/shared/ui/Avatar';
import { ThemeToggle } from '@/shared/ui/ThemeToggle';

// user w takiej postaci, w jakiej zwraca go backend; Wyloguj tylko z onLogout.
// flex-1 po obu stronach trzyma linki na środku
export function AppNavbar({ user, onLogout }) {
  return (
    <Navbar>
      <div className="flex flex-1">
        <Brand />
      </div>
      <NavLinks isAdmin={user.role === 'admin'} />
      <div className="flex flex-1 items-center justify-end gap-4">
        <ThemeToggle />
        <Avatar
          firstName={user.first_name}
          lastName={user.last_name}
          src={user.avatar_path && `/uploads/${user.avatar_path}`}
        />
        {onLogout && <LogoutButton onClick={onLogout} />}
      </div>
    </Navbar>
  );
}
