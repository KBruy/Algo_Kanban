import { Navigate } from 'react-router';

import { AuthLayout } from '@/features/auth/AuthLayout';
import { LoginForm } from '@/features/auth/LoginForm';
import { NewPasswordForm } from '@/features/auth/NewPasswordForm';
import { useSession } from '@/features/auth/useSession';

// Jedno okienko naraz: logowanie, a przy haśle od admina zmiana hasła.
// Zalogowany z własnym hasłem od razu wraca na stronę główną
export function LoginPage() {
  const { status, user } = useSession();

  if (status === 'user' && !user.must_change_password) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthLayout subtitle="Logowanie">
      {status === 'user' ? <NewPasswordForm /> : <LoginForm />}
    </AuthLayout>
  );
}
