import { RemoveButton } from '@/shared/ui/RemoveButton';
import { Text } from '@/shared/ui/Text';

// Usuwanie zadania; done to karta w Done, takiej backend nie usunie.
// Kartę, która była tam wcześniej, odrzuci dopiero backend i błąd będzie tutaj
export function CardRemove({ done, onRemove }) {
  return (
    <div className="space-y-2">
      <RemoveButton
        className="w-full"
        disabled={done}
        title="Usunąć zadanie?"
        description="Zadanie zniknie razem z opisem, zdjęciami, komentarzami i historią. Nie da się go przywrócić."
        onRemove={onRemove}
      >
        Usuń zadanie
      </RemoveButton>
      {done && (
        <Text size="small" tone="muted">
          Ukończonego zadania nie można usunąć
        </Text>
      )}
    </div>
  );
}
