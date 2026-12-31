import { CardDescription } from '@/features/card/CardDescription';
import { CardFacts } from '@/features/card/CardFacts';
import { describePlace } from '@/features/card/cardPlace';
import { CardTitle } from '@/features/card/CardTitle';
import { confirmDiscard } from '@/shared/lib/confirmDiscard';
import { useEdit } from '@/shared/lib/useEdit';
import { Modal } from '@/shared/ui/Modal';

// Okno z wczytaną kartą; actions to zapisy z useCard
export function CardDetails({ card, board, tags, actions, onClose }) {
  const title = useEdit(card.title, (value) =>
    actions.update({ title: value }),
  );
  const description = useEdit(card.description, (value) =>
    actions.update({ description: value || null }),
  );
  const unsaved = title.changed || description.changed;

  return (
    <Modal
      title={<CardTitle card={card} edit={title} />}
      subtitle={describePlace(card, board)}
      canClose={() => !unsaved || confirmDiscard()}
      onClose={onClose}
    >
      <div className="grid min-h-full gap-5 md:grid-cols-[minmax(0,1fr)_20rem]">
        <CardDescription description={card.description} edit={description} />
        <CardFacts card={card} board={board} tags={tags} actions={actions} />
      </div>
    </Modal>
  );
}
