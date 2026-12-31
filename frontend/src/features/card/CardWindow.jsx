import { CardDetails } from '@/features/card/CardDetails';
import { findOnBoard } from '@/features/card/cardPlace';
import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';
import { Modal } from '@/shared/ui/Modal';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Pobiera i zapisuje kartę; board to dane z useBoard (panele, kolumny, członkowie)
export function CardWindow({ cardId, board, onClose }) {
  const { data, loading, error, reload } = useRequest(`/cards/${cardId}`);
  const card = data ?? findOnBoard(board, cardId);

  // błąd leci dalej i pokazuje go formularz
  async function updateCard(changes) {
    await request(`/cards/${cardId}`, { method: 'PATCH', body: changes });
    await Promise.all([reload(), board.reload()]);
  }

  if (error || !card) {
    return (
      <Modal title={`Zadanie #${cardId}`} size="small" onClose={onClose}>
        <RequestMessage loading={loading} error={error} />
      </Modal>
    );
  }

  return (
    <CardDetails
      card={card}
      board={board}
      onUpdate={updateCard}
      onClose={onClose}
    />
  );
}
