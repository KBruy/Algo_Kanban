import { Navigate } from 'react-router';

import { AuthLayout } from '@/features/auth/AuthLayout';
import { LoginForm } from '@/features/auth/LoginForm';
import { useSession } from '@/features/auth/useSession';

// Zalogowany od razu wraca na stronę główną
export function LoginPage() {
  const { status } = useSession();
  if (status === 'user') return <Navigate to="/" replace />;

  return (
    <AuthLayout subtitle="Logowanie">
      <LoginForm />
    </AuthLayout>
  );
}
