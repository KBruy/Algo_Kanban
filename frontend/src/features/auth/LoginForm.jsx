import { useState } from 'react';

import { useSession } from '@/features/auth/useSession';
import { Button } from '@/shared/ui/Button';
import { Heading } from '@/shared/ui/Heading';
import { PasswordField } from '@/shared/ui/PasswordField';
import { Text } from '@/shared/ui/Text';
import { TextField } from '@/shared/ui/TextField';

// Błąd z backendu (np. „Zły e-mail lub hasło”) pokazujemy nad przyciskiem
export function LoginForm() {
  const { logIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    try {
      await logIn(email, password);
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="text-center">
        <Heading level={2}>Zaloguj się</Heading>
      </div>
      <TextField
        label="E-mail"
        type="email"
        autoComplete="username"
        placeholder="imie.nazwisko@…"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        label="Hasło"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error && (
        <Text size="small" tone="error" role="alert">
          {error}
        </Text>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Logowanie…' : 'Zaloguj się'}
      </Button>
    </form>
  );
}
