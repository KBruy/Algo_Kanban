import { useSortable } from '@dnd-kit/sortable';

import { cardKey } from '@/features/board/dragIds';
import { TaskCard } from '@/features/board/TaskCard';

// Karta, którą można przeciągać; na czas przeciągania zostaje po niej blade miejsce,
// a pod kursorem jedzie kopia z PanelColumns
export function DraggableCard({ card, disabled }) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: cardKey(card.id),
    disabled,
    attributes: { roleDescription: 'karta do przeciągania' },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform:
          transform && `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        transition,
      }}
      className={`cursor-grab rounded-lg select-none focus-visible:outline-2 focus-visible:outline-accent ${isDragging ? 'opacity-40' : ''}`}
      {...attributes}
      {...listeners}
    >
      <TaskCard card={card} />
    </div>
  );
}
