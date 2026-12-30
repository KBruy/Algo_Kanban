import { useSession } from '@/features/auth/useSession';
import { AppNavbar } from '@/features/navbar/AppNavbar';

// Navbar zalogowanego użytkownika; tylko na stronach za RequireSession
export function SessionNavbar() {
  const { user, logOut } = useSession();

  return <AppNavbar user={user} onLogout={logOut} />;
}
