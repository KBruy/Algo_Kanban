import { Navigate, Outlet } from 'react-router';

import { useSession } from '@/features/auth/useSession';
import { Text } from '@/shared/ui/Text';

// Strefa dla zalogowanych: gość i konto z hasłem od admina idą na /login
export function RequireSession() {
  const { status, user } = useSession();

  if (status === 'loading') {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Text tone="muted">Wczytywanie…</Text>
      </div>
    );
  }
  if (status === 'guest' || user.must_change_password) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
