import { useState } from 'react';

import {
  findCard,
  placeCard,
  targetPosition,
} from '@/features/board/cardOrder';
import { isColumnKey, toId } from '@/features/board/dragIds';

// Przeciąganie kart w jednym panelu. draft to układ pokazywany w trakcie
// i podczas zapisu; potem wracają kolumny z backendu, a przy błędzie stare.
// onMove(cardId, columnId, position) zapisuje i odświeża tablicę
export function useCardDrag(columns, onMove) {
  const [draft, setDraft] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const shown = draft ?? columns;

  function handleStart({ active }) {
    setError('');
    setDraft(columns);
    setActiveId(toId(active.id));
  }

  // przejście do innej kolumny; kolejność w tej samej pokazuje sam dnd-kit
  function handleOver({ active, over }) {
    if (!over) return;
    const cardId = toId(active.id);
    const from = findCard(shown, cardId);

    if (isColumnKey(over.id)) {
      const to = shown.find(({ id }) => id === toId(over.id));
      if (to.id !== from.column.id) {
        setDraft(placeCard(shown, cardId, to.id, to.cards.length));
      }
      return;
    }

    const to = findCard(shown, toId(over.id));
    if (to.column.id === from.column.id) return;
    // środek przeciąganej karty poniżej środka wskazanej: wstaw za nią
    const { top, height } = active.rect.current.translated;
    const below = top + height / 2 > over.rect.top + over.rect.height / 2;
    setDraft(
      placeCard(shown, cardId, to.column.id, to.index + (below ? 1 : 0)),
    );
  }

  function handleCancel() {
    setActiveId(null);
    setDraft(null);
  }

  async function handleEnd({ active, over }) {
    const cardId = toId(active.id);
    let next = shown;
    if (over && !isColumnKey(over.id)) {
      const to = findCard(shown, toId(over.id));
      next = placeCard(shown, cardId, to.column.id, to.index);
    }

    const before = findCard(columns, cardId);
    const after = findCard(next, cardId);
    if (before.column.id === after.column.id && before.index === after.index) {
      handleCancel();
      return;
    }

    setActiveId(null);
    setDraft(next);
    setSaving(true);
    try {
      await onMove(cardId, after.column.id, targetPosition(next, cardId));
    } catch (err) {
      setError(err.message);
    }
    setDraft(null);
    setSaving(false);
  }

  return {
    columns: shown,
    activeCard: activeId && findCard(shown, activeId).card,
    saving,
    error,
    handlers: {
      onDragStart: handleStart,
      onDragOver: handleOver,
      onDragEnd: handleEnd,
      onDragCancel: handleCancel,
    },
  };
}
