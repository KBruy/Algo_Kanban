import { CardDetails } from '@/features/card/CardDetails';
import { useCard } from '@/features/card/useCard';
import { Modal } from '@/shared/ui/Modal';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// board to dane z useBoard (panele, kolumny, członkowie), tags to tagi kategorii
export function CardWindow({ cardId, board, tags, onClose }) {
  const { card, loading, error, history, ...actions } = useCard(
    cardId,
    board,
    onClose,
  );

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
      tags={tags}
      history={history}
      actions={actions}
      onClose={onClose}
    />
  );
}
