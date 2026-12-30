import { DragOverlay } from '@dnd-kit/core';
import { createPortal } from 'react-dom';

import { TaskCard } from '@/features/board/TaskCard';

// Kopia karty pod kursorem; w body, żeby nie ucinało jej przewijanie panelu
export function CardOverlay({ card }) {
  return createPortal(
    <DragOverlay>
      {card && (
        <div className="cursor-grabbing rounded-lg shadow-xl">
          <TaskCard card={card} />
        </div>
      )}
    </DragOverlay>,
    document.body,
  );
}
