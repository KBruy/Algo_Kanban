import { closestCenter, closestCorners, pointerWithin } from '@dnd-kit/core';

import { cardKey, isColumnKey, toId } from '@/features/board/dragIds';

// Nad czym jest przeciągana karta: najpierw kolumna pod kursorem, potem
// najbliższa karta w tej kolumnie. Pusta kolumna sama jest celem
export function createCollision(columns) {
  return function detect(args) {
    // klawiatura nie ma kursora
    if (!args.pointerCoordinates) return closestCorners(args);

    const only = (test) =>
      args.droppableContainers.filter(({ id }) => test(id));
    const [hit] = pointerWithin({
      ...args,
      droppableContainers: only(isColumnKey),
    });
    if (!hit) return [];

    const { cards } = columns.find(({ id }) => id === toId(hit.id));
    const keys = cards.map(({ id }) => cardKey(id));
    if (keys.length === 0) return [hit];
    return closestCenter({
      ...args,
      droppableContainers: only((id) => keys.includes(id)),
    });
  };
}
