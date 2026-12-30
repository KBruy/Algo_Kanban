import { useState } from 'react';

import { changePassword } from '@/features/auth/sessionApi';
import { useSession } from '@/features/auth/useSession';
import { Button } from '@/shared/ui/Button';
import { Heading } from '@/shared/ui/Heading';
import { PasswordField } from '@/shared/ui/PasswordField';
import { Text } from '@/shared/ui/Text';

// Tyle samo wymaga backend (8–72 znaki)
const MIN_LENGTH = 8;

// Pierwsze logowanie: hasło od admina trzeba zamienić na własne
export function NewPasswordForm() {
  const { reload } = useSession();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const tooShort = password.length > 0 && password.length < MIN_LENGTH;
  const mismatch = repeat.length > 0 && repeat !== password;

  async function handleSubmit(event) {
    event.preventDefault();
    if (password.length < MIN_LENGTH || repeat !== password) return;
    setError('');
    setPending(true);
    try {
      await changePassword(current, password);
      // reload zdejmuje must_change_password i wpuszcza dalej
      await reload();
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="space-y-1 text-center">
        <Heading level={2}>Ustaw nowe hasło</Heading>
        <Text size="small" tone="muted">
          To pierwsze logowanie: zamień hasło od administratora na własne.
        </Text>
      </div>
      <PasswordField
        label="Obecne hasło"
        autoComplete="current-password"
        required
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
      />
      <PasswordField
        label="Nowe hasło"
        autoComplete="new-password"
        required
        error={tooShort && `Co najmniej ${MIN_LENGTH} znaków`}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordField
        label="Powtórz hasło"
        autoComplete="new-password"
        required
        error={mismatch && 'Hasła się różnią'}
        value={repeat}
        onChange={(event) => setRepeat(event.target.value)}
      />
      {error && (
        <Text size="small" tone="error" role="alert">
          {error}
        </Text>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Zapisywanie…' : 'Zapisz hasło'}
      </Button>
    </form>
  );
}
