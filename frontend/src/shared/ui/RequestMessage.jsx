import { Text } from '@/shared/ui/Text';

// Komunikat zamiast danych: wczytywanie, błąd albo pusta lista
export function RequestMessage({ loading, error, empty }) {
  if (loading) return <Text tone="muted">Wczytywanie…</Text>;
  if (error) {
    return (
      <Text tone="error" role="alert">
        {error}
      </Text>
    );
  }
  return <Text tone="muted">{empty}</Text>;
}
