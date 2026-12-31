import { useId, useState } from 'react';

import { CloseIcon } from '@/shared/icons/CloseIcon';
import { useSave } from '@/shared/lib/useSave';
import { Field } from '@/shared/ui/Field';
import { IconButton } from '@/shared/ui/IconButton';
import { Input } from '@/shared/ui/Input';

// Data zapisuje się po wyjściu z pola albo Enterem, a nie po każdej cyfrze
export function CardDeadline({ deadline, onSave }) {
  const id = useId();
  const field = useSave(deadline, onSave);
  const [draft, setDraft] = useState(null);
  const [round, setRound] = useState(0);
  const value = draft ?? field.value ?? '';

  function commit(input) {
    // niepełna data ma pustą wartość, a to nie znaczy „usuń deadline”
    if (input.validity.badInput) return field.setError('Niepełna data');
    if (draft === null) return;
    setDraft(null);
    field.save(draft || null);
  }

  function clear() {
    setRound(round + 1);
    setDraft(null);
    field.save(null);
  }

  // Escape cofa wpisaną datę zamiast zamykać okno
  function handleKeyDown(event) {
    if (event.key === 'Enter') commit(event.currentTarget);
    if (event.key !== 'Escape' || draft === null) return;
    event.preventDefault();
    setDraft(null);
    field.setError('');
  }

  return (
    <Field id={id} label="Deadline" error={field.error}>
      <div className="flex items-center gap-1">
        <Input
          // nowe pole po „Usuń”, bo niepełnej daty React nie widzi i by jej nie skasował
          key={round}
          id={id}
          type="date"
          max="9999-12-31"
          aria-invalid={Boolean(field.error)}
          aria-describedby={field.error ? `${id}-error` : undefined}
          value={value}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.currentTarget)}
          onKeyDown={handleKeyDown}
        />
        {(value || deadline) && (
          <IconButton
            label="Usuń deadline"
            // bez tego wyjście z pola najpierw zapisałoby wpisaną datę
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            <CloseIcon className="size-4" />
          </IconButton>
        )}
      </div>
    </Field>
  );
}
