import { Heading } from '@/shared/ui/Heading';
import { Text } from '@/shared/ui/Text';

export const title = 'Teksty';

export function Preview() {
  return (
    <div className="space-y-3">
      <Heading level={1}>Nagłówek h1</Heading>
      <Heading level={2}>Nagłówek h2</Heading>
      <Heading level={3}>Nagłówek h3</Heading>
      <Text>Zwykły tekst</Text>
      <Text size="small">Mały tekst</Text>
      <Text size="tiny">Najmniejszy tekst</Text>
      <Text tone="muted">Tekst pomocniczy</Text>
      <Text tone="success">Zapisano zmiany</Text>
      <Text tone="error">Zły e-mail lub hasło</Text>
    </div>
  );
}
