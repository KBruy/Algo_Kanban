import { findOnBoard } from '@/features/card/cardPlace';
import { useHistory } from '@/features/card/useHistory';
import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';

// Pozycja za ostatnią kartą: backend przycina ją do długości kolumny
const LAST = 1_000_000;

// Karta i jej zmiany; po każdej odświeża się okno, historia i tablica (board
// z useBoard). onRemoved zamyka okno po usunięciu karty.
// Błąd zapisu leci dalej i pokazuje go pole, którego dotyczy
export function useCard(cardId, board, onRemoved) {
  const path = `/cards/${cardId}`;
  const { data, loading, error, reload } = useRequest(path);
  const history = useHistory(cardId);

  async function send(url, options) {
    await request(url, options);
    await Promise.all([reload(), history.reload(), board.reload()]);
  }

  return {
    card: data ?? findOnBoard(board, cardId),
    loading,
    error,
    history,
    // changes to zmienione pola, np. { title }
    update: (changes) => send(path, { method: 'PATCH', body: changes }),
    setPanel: (id) =>
      send(`${path}/panel`, { method: 'POST', body: { panel_id: id } }),
    setColumn: (id) =>
      send(`${path}/move`, {
        method: 'POST',
        body: { column_id: id, position: LAST },
      }),
    setAssignee: (id, on) =>
      on
        ? send(`${path}/assignees`, { method: 'POST', body: { user_id: id } })
        : send(`${path}/assignees/${id}`, { method: 'DELETE' }),
    setTag: (id, on) =>
      on
        ? send(`${path}/tags`, { method: 'POST', body: { tag_id: id } })
        : send(`${path}/tags/${id}`, { method: 'DELETE' }),
    // karty już nie ma, więc odświeża się tylko tablica
    remove: async () => {
      await request(path, { method: 'DELETE' });
      onRemoved();
      await board.reload();
    },
  };
}
