import { CardSelect } from '@/features/card/CardSelect';
import { statusLock } from '@/features/card/cardPlace';

const toOption = ({ id, name }) => ({ value: id, label: name });

// Panel i status (kolumna); po zmianie karta trafia na koniec kolumny
export function CardPlaceFields({ card, board, actions }) {
  return (
    <>
      <CardSelect
        label="Panel"
        // zamkniętego panelu nie ma na tablicy, ale kartę można z niego zabrać
        placeholder="Zamknięty panel"
        options={board.panels.map(toOption)}
        value={card.panel_id}
        onSave={actions.setPanel}
        locked={card.is_archived && 'Karta jest w archiwum'}
      />
      <CardSelect
        label="Status"
        options={board.columns.map(toOption)}
        value={card.column_id}
        onSave={actions.setColumn}
        locked={statusLock(card, board)}
      />
    </>
  );
}
