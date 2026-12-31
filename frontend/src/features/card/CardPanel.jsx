import { useState } from 'react';

import { useSave } from '@/shared/lib/useSave';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { SelectField } from '@/shared/ui/SelectField';

// Panel karty; zmiana zapisuje się dopiero po potwierdzeniu w okienku
export function CardPanel({ card, panels, onSave }) {
  const field = useSave(card.panel_id, onSave);
  const [target, setTarget] = useState(null);

  function handleChange(id) {
    if (id !== field.value) setTarget(panels.find((panel) => panel.id === id));
  }

  return (
    <>
      <SelectField
        label="Panel"
        // zamkniętego panelu nie ma na tablicy, ale kartę można z niego zabrać
        placeholder="Zamknięty panel"
        options={panels.map(({ id, name }) => ({ value: id, label: name }))}
        value={field.value}
        onChange={handleChange}
        error={field.error}
        disabled={card.is_archived}
        hint={card.is_archived && 'Karta jest w archiwum'}
      />
      {target && (
        <ConfirmModal
          title="Przenieść do innego panelu?"
          onConfirm={() => field.save(target.id)}
          onClose={() => setTarget(null)}
        >
          To istotna zmiana: zadanie #{card.id} zniknie z obecnego panelu i
          trafi do panelu „{target.name}”.
        </ConfirmModal>
      )}
    </>
  );
}
