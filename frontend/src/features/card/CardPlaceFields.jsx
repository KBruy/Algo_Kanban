import { CardPanel } from '@/features/card/CardPanel';
import { CardSelect } from '@/features/card/CardSelect';
import { statusLock } from '@/features/card/cardPlace';

// Panel i status (kolumna); po zmianie karta trafia na koniec kolumny
export function CardPlaceFields({ card, board, actions }) {
  return (
    <>
      <CardPanel card={card} panels={board.panels} onSave={actions.setPanel} />
      <CardSelect
        label="Status"
        options={board.columns.map(({ id, name }) => ({
          value: id,
          label: name,
        }))}
        value={card.column_id}
        onSave={actions.setColumn}
        locked={statusLock(card, board)}
      />
    </>
  );
}
