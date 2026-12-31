import { Box } from '@/shared/ui/Box';
import { Heading } from '@/shared/ui/Heading';
import { Markdown } from '@/shared/ui/Markdown';
import { Text } from '@/shared/ui/Text';

// Box rozciąga się do wysokości bocznej kolumny, także przy krótkim opisie
export function CardDescription({ description }) {
  return (
    <Box>
      <section className="space-y-3">
        <Heading level={3}>Opis zadania</Heading>
        {description ? (
          <Markdown>{description}</Markdown>
        ) : (
          <Text tone="muted">Brak opisu</Text>
        )}
      </section>
    </Box>
  );
}
