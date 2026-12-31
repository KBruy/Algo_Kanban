import { Button } from '@/shared/ui/Button';
import { Text } from '@/shared/ui/Text';

// „Zapisz” i „Anuluj” pod polem oraz błąd zapisu; edit to wynik useEdit
export function EditActions({ edit, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="submit" size="small" disabled={disabled || edit.saving}>
        {edit.saving ? 'Zapisywanie…' : 'Zapisz'}
      </Button>
      <Button
        variant="outline"
        size="small"
        disabled={edit.saving}
        onClick={edit.cancel}
      >
        Anuluj
      </Button>
      {edit.error && (
        <Text size="small" tone="error" role="alert">
          {edit.error}
        </Text>
      )}
    </div>
  );
}
