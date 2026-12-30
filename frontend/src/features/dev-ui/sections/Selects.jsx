import { useState } from 'react';

import { MultiSelect } from '@/shared/ui/MultiSelect';
import { SelectField } from '@/shared/ui/SelectField';

export const title = 'Listy wyboru';

const STATUSES = ['To do', 'In progress', 'In review', 'Rework', 'Done'];
const PRIORITIES = ['P0', 'P1', 'P2', 'NTH'];

const PEOPLE = ['Krystian Bury', 'Łukasz Żak', 'Monika Świgost'];

const toOptions = (names) =>
  names.map((name) => ({ value: name, label: name }));

export function Preview() {
  const [status, setStatus] = useState('In progress');
  const [priority, setPriority] = useState(null);
  const [filter, setFilter] = useState(['P0', 'P1']);
  const [people, setPeople] = useState([]);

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
      <div className="flex flex-wrap gap-3">
        <div className="w-40">
          <MultiSelect
            label="Priorytet"
            options={toOptions(PRIORITIES)}
            values={filter}
            onChange={setFilter}
          />
        </div>
        <div className="w-40">
          <MultiSelect
            label="Osoba"
            options={toOptions(PEOPLE)}
            values={people}
            onChange={setPeople}
            searchable
          />
        </div>
        <div className="w-32">
          <MultiSelect label="Tag" options={[]} values={[]} />
        </div>
      </div>
    </div>
  );
}
