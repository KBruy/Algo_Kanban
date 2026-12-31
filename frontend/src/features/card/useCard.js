import { findOnBoard } from '@/features/card/cardPlace';
import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';

// Karta i jej zmiany; po każdej odświeża się okno i tablica (board z useBoard).
// Błąd zapisu leci dalej i pokazuje go pole, którego dotyczy
export function useCard(cardId, board) {
  const path = `/cards/${cardId}`;
  const { data, loading, error, reload } = useRequest(path);

  async function send(url, options) {
    await request(url, options);
    await Promise.all([reload(), board.reload()]);
  }

  return {
    card: data ?? findOnBoard(board, cardId),
    loading,
    error,
    // changes to zmienione pola, np. { title }
    update: (changes) => send(path, { method: 'PATCH', body: changes }),
    setAssignee: (id, on) =>
      on
        ? send(`${path}/assignees`, { method: 'POST', body: { user_id: id } })
        : send(`${path}/assignees/${id}`, { method: 'DELETE' }),
    setTag: (id, on) =>
      on
        ? send(`${path}/tags`, { method: 'POST', body: { tag_id: id } })
        : send(`${path}/tags/${id}`, { method: 'DELETE' }),
  };
}
