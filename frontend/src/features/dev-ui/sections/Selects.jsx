import { useState } from 'react';

import { SelectField } from '@/shared/ui/SelectField';

export const title = 'Listy wyboru';

const STATUSES = ['To do', 'In progress', 'In review', 'Rework', 'Done'];
const PRIORITIES = ['P0', 'P1', 'P2', 'NTH'];

const toOptions = (names) =>
  names.map((name) => ({ value: name, label: name }));

export function Preview() {
  const [status, setStatus] = useState('In progress');
  const [priority, setPriority] = useState(null);

  return (
    <div className="max-w-sm space-y-4">
      <SelectField
        label="Status"
        options={toOptions(STATUSES)}
        value={status}
        onChange={setStatus}
      />
      <SelectField
        label="Priorytet"
        options={toOptions(PRIORITIES)}
        value={priority}
        onChange={setPriority}
        error={priority ? undefined : 'Wybierz priorytet'}
      />
      <SelectField label="Panel" options={[]} placeholder="Brak" disabled />
    </div>
  );
}
