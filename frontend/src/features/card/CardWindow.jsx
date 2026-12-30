import { CardDescription } from '@/features/card/CardDescription';
import { CardFacts } from '@/features/card/CardFacts';
import { describePlace, findOnBoard } from '@/features/card/cardPlace';
import { CardTitle } from '@/features/card/CardTitle';
import { useRequest } from '@/shared/api/useRequest';
import { Modal } from '@/shared/ui/Modal';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Okno ze szczegółami karty; board to dane z useBoard (panele, kolumny, członkowie)
export function CardWindow({ cardId, board, onClose }) {
  const { data, loading, error } = useRequest(`/cards/${cardId}`);
  const card = data ?? findOnBoard(board, cardId);

  if (error || !card) {
    return (
      <Modal title={`Zadanie #${cardId}`} size="small" onClose={onClose}>
        <RequestMessage loading={loading} error={error} />
      </Modal>
    );
  }

  return (
    <Modal
      title={<CardTitle card={card} />}
      subtitle={describePlace(card, board)}
      onClose={onClose}
    >
      <div className="grid min-h-full gap-5 md:grid-cols-[minmax(0,1fr)_20rem]">
        <CardDescription description={card.description} />
        <CardFacts
          card={card}
          author={board.members.find(
            ({ user_id }) => user_id === card.author_id,
          )}
        />
      </div>
    </Modal>
  );
}
