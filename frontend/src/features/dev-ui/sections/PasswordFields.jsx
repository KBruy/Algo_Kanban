import { PasswordField } from '@/shared/ui/PasswordField';

export const title = 'Pola hasła';

export function Preview() {
  return (
    <div className="max-w-sm space-y-4">
      <PasswordField label="Hasło" autoComplete="current-password" />
      <PasswordField
        label="Nowe hasło"
        autoComplete="new-password"
        error="Hasło jest za krótkie"
      />
    </div>
  );
}
