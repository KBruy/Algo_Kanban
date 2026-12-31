import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { ColumnHeader } from '@/features/board/ColumnHeader';
import { cardKey, columnKey } from '@/features/board/dragIds';
import { DraggableCard } from '@/features/board/DraggableCard';
import { Box } from '@/shared/ui/Box';

// Kolumna w kształcie z backendu: { id, name, is_done, cards }, wewnątrz DndContext.
// min-h zostawia miejsce na upuszczenie karty, nawet gdy kolumna jest pusta
export function BoardColumn({
  column,
  disabled,
  onOpenCard,
  archivedCount,
  onOpenArchive,
}) {
  const { setNodeRef } = useDroppable({ id: columnKey(column.id) });

  return (
    <div ref={setNodeRef} className="flex w-72 shrink-0">
      <Box layer="subtle" size="small" className="flex w-full flex-col gap-3">
        <ColumnHeader
          name={column.name}
          count={column.cards.length}
          archivedCount={archivedCount}
          onOpenArchive={column.is_done ? onOpenArchive : undefined}
        />
        <SortableContext
          items={column.cards.map(({ id }) => cardKey(id))}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex min-h-24 flex-col gap-2">
            {column.cards.map((card) => (
              <DraggableCard
                key={card.id}
                card={card}
                disabled={disabled}
                onOpen={onOpenCard}
              />
            ))}
          </div>
        </SortableContext>
      </Box>
    </div>
  );
}
