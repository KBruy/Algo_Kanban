import { CardDescriptionForm } from '@/features/card/CardDescriptionForm';
import { Box } from '@/shared/ui/Box';
import { EditButton } from '@/shared/ui/EditButton';
import { Heading } from '@/shared/ui/Heading';
import { Markdown } from '@/shared/ui/Markdown';
import { Text } from '@/shared/ui/Text';

// Box wypełnia wolne miejsce obok bocznej kolumny, także przy krótkim opisie.
// Bez canEdit nie ma ołówka
export function CardDescription({ description, edit, canEdit }) {
  return (
    <Box className="grow">
      <section className="space-y-3">
        <div className="flex h-8 items-center gap-2">
          <Heading level={3}>Opis zadania</Heading>
          {canEdit && !edit.editing && (
            <EditButton label="Edytuj opis" {...edit.openProps} />
          )}
        </div>
        {edit.editing && <CardDescriptionForm edit={edit} />}
        {!edit.editing && description && <Markdown>{description}</Markdown>}
        {!edit.editing && !description && <Text tone="muted">Brak opisu</Text>}
      </section>
    </Box>
  );
}
