import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

import { createCollision } from '@/features/board/boardCollision';
import { BoardColumn } from '@/features/board/BoardColumn';
import { CardOverlay } from '@/features/board/CardOverlay';
import { DRAG_ACCESSIBILITY } from '@/features/board/dragTexts';
import { useCardDrag } from '@/features/board/useCardDrag';
import { Text } from '@/shared/ui/Text';

// Kolumny panelu obok siebie, karty przeciąga się między nimi;
// przewijaniem w poziomie zajmuje się Panel
export function PanelColumns({ columns, onMove, ...columnProps }) {
  const drag = useCardDrag(columns, onMove);
  const sensors = useSensors(
    // dopiero po 6px, żeby zwykłe kliknięcie nie było przeciąganiem
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter jest zajęty, otwiera kartę
      keyboardCodes: {
        start: ['Space'],
        cancel: ['Escape'],
        end: ['Space', 'Enter'],
      },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={createCollision(drag.columns)}
      accessibility={DRAG_ACCESSIBILITY}
      {...drag.handlers}
    >
      {drag.error && (
        <div className="sticky left-0 mb-3 w-fit">
          <Text size="small" tone="error" role="alert">
            {drag.error}
          </Text>
        </div>
      )}
      <div className="flex gap-4">
        {drag.columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            disabled={drag.saving}
            {...columnProps}
          />
        ))}
      </div>
      <CardOverlay card={drag.activeCard} />
    </DndContext>
  );
}
