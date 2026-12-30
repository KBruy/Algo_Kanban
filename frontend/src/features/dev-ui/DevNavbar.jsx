import { useSession } from '@/features/auth/useSession';
import { AppNavbar } from '@/features/navbar/AppNavbar';

const SAMPLE_USER = {
  first_name: 'Krystian',
  last_name: 'Bury',
  role: 'admin',
};

// Zalogowany widzi siebie i może się wylogować; bez sesji przykładowy admin
export function DevNavbar() {
  const { status, user, logOut } = useSession();

  if (status === 'user') return <AppNavbar user={user} onLogout={logOut} />;
  return <AppNavbar user={SAMPLE_USER} />;
}
