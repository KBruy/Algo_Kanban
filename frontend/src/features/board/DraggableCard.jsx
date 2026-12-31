import { useSortable } from '@dnd-kit/sortable';

import { cardKey } from '@/features/board/dragIds';
import { TaskCard } from '@/features/board/TaskCard';

// Karta, którą można przeciągać, a kliknięciem otworzyć. Na czas przeciągania
// zostaje po niej blade miejsce, a pod kursorem jedzie kopia z PanelColumns
export function DraggableCard({ card, disabled, onOpen }) {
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

  // Enter otwiera, spacja podnosi; w trakcie przenoszenia oba ma dnd-kit
  function handleKeyDown(event) {
    if (event.key === 'Enter' && onOpen && !isDragging) {
      event.preventDefault();
      onOpen(card.id);
    } else {
      listeners?.onKeyDown(event);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        transform:
          transform && `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        transition,
      }}
      className={`${onOpen ? 'cursor-pointer' : 'cursor-grab'} rounded-lg select-none focus-visible:outline-2 focus-visible:outline-accent ${isDragging ? 'opacity-40' : ''}`}
      {...attributes}
      {...listeners}
      onClick={onOpen && (() => onOpen(card.id))}
      onKeyDown={handleKeyDown}
    >
      <TaskCard card={card} />
    </div>
  );
}
