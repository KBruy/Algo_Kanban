import { CardTitleForm } from '@/features/card/CardTitleForm';
import { Badge } from '@/shared/ui/Badge';
import { EditButton } from '@/shared/ui/EditButton';
import { Heading } from '@/shared/ui/Heading';

// Numer i tytuł w nagłówku okna; pierwsza linia tytułu równo z numerem.
// Bez canEdit nie ma ołówka
export function CardTitle({ card, edit, canEdit }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 items-center">
        <Badge tone="outline">#{card.id}</Badge>
      </span>
      {edit.editing ? (
        <CardTitleForm edit={edit} />
      ) : (
        <>
          <div className="min-w-0 py-0.5">
            <Heading level={2}>{card.title}</Heading>
          </div>
          {canEdit && <EditButton label="Edytuj tytuł" {...edit.openProps} />}
        </>
      )}
    </div>
  );
}
