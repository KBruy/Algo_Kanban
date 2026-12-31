import { useId, useState } from 'react';

import { useToggles } from '@/shared/lib/useToggles';
import { AddButton } from '@/shared/ui/AddButton';
import { AddMenu } from '@/shared/ui/AddMenu';
import { Field } from '@/shared/ui/Field';

// Wybrane rzeczy (osoby, tagi), a za nimi plus z listą, która dodaje je i usuwa.
// addText to napis przy plusie. options: [{ value, label }], children rysuje wybraną rzecz o danym value,
// locked to napis zamiast plusa, gdy zmiany są zablokowane, className układa je obok siebie albo jedna pod drugą
export function CardPicker({
  label,
  action,
  addText,
  placeholder,
  shape,
  options,
  ids,
  onToggle,
  locked,
  className,
  children,
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { isOn, toggle, error } = useToggles(ids, onToggle);
  const values = options.map(({ value }) => value).filter(isOn);

  // lista oddaje całe zaznaczenie, a zmienia się w nim zawsze jedna opcja
  function handleChange(next) {
    const changed = options.find(
      ({ value }) => values.includes(value) !== next.includes(value),
    );
    toggle(changed.value);
  }

  // po Escape menu znika, więc fokus wraca na plus
  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) document.getElementById(id).focus();
  }

  return (
    <Field id={id} label={label} error={error}>
      <div className="relative text-sm" onKeyDown={handleKeyDown}>
        <ul className={`flex ${className}`}>
          {values.map((value) => (
            <li key={value}>{children(value)}</li>
          ))}
          {!locked && options.length > 0 && (
            <li>
              <AddButton
                id={id}
                label={action}
                shape={shape}
                aria-expanded={open}
                aria-describedby={error ? `${id}-error` : undefined}
                // bez tego klik najpierw zamknąłby menu, a potem znów je otworzył
                onMouseDown={(event) => open && event.preventDefault()}
                onClick={() => setOpen(!open)}
              >
                {addText}
              </AddButton>
            </li>
          )}
          {locked && <li className="text-muted">{locked}</li>}
          {options.length === 0 && <li className="text-muted">Brak</li>}
        </ul>
        {open && (
          <AddMenu
            label={action}
            placeholder={placeholder}
            options={options}
            values={values}
            onChange={handleChange}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    </Field>
  );
}
