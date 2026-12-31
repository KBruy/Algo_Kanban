import { useEffect } from 'react';

import { CommentField } from '@/features/card/CommentField';
import { formatDateTime } from '@/shared/lib/dates';
import { useDraftFlag } from '@/shared/lib/useDraftFlag';
import { useEdit } from '@/shared/lib/useEdit';
import { Box } from '@/shared/ui/Box';
import { Button } from '@/shared/ui/Button';
import { EditActions } from '@/shared/ui/EditActions';
import { Person } from '@/shared/ui/Person';
import { RemoveButton } from '@/shared/ui/RemoveButton';
import { Text } from '@/shared/ui/Text';

// Komentarz w historii; own to własny, tylko taki można zmienić i usunąć.
// setEditing zmienia w HistoryList listę id edytowanych komentarzy
export function HistoryComment({
  comment,
  author,
  own,
  drafts,
  setEditing,
  onEdit,
  onRemove,
}) {
  const { id } = comment;
  const edit = useEdit(comment.content, onEdit);
  const { editing } = edit;
  useDraftFlag(drafts, edit.changed);

  useEffect(() => {
    if (!editing) return;
    setEditing((ids) => [...ids, id]);
    return () => setEditing((ids) => ids.filter((other) => other !== id));
  }, [editing, id, setEditing]);

  return (
    <Box size="small" layer="subtle">
      <div className="space-y-2">
        <div className="flex min-h-8 flex-wrap items-center gap-x-3 text-sm">
          {author ? <Person person={author} /> : comment.actor}
          <Text size="small" tone="muted">
            {formatDateTime(comment.created_at)}
          </Text>
          {own && !editing && (
            <div className="ml-auto flex items-center">
              <Button variant="link" size="small" {...edit.openProps}>
                Edytuj
              </Button>
              <RemoveButton
                variant="link"
                size="small"
                title="Usunąć komentarz?"
                description="Komentarz zniknie z historii zadania i nie da się go przywrócić."
                onRemove={onRemove}
              >
                Usuń
              </RemoveButton>
            </div>
          )}
        </div>
        {editing ? (
          <form className="space-y-2" {...edit.formProps}>
            <CommentField {...edit.fieldProps} />
            <EditActions
              edit={edit}
              disabled={edit.fieldProps.value.trim() === ''}
            />
          </form>
        ) : (
          <div className="whitespace-pre-wrap">{comment.content}</div>
        )}
      </div>
    </Box>
  );
}
