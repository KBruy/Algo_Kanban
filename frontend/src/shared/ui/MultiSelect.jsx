import { useState } from 'react';

import { matchesText } from '@/shared/lib/matchesText';
import { useListbox } from '@/shared/lib/useListbox';
import { Badge } from '@/shared/ui/Badge';
import { SelectInput } from '@/shared/ui/SelectInput';
import { SelectList } from '@/shared/ui/SelectList';
import { SelectOption } from '@/shared/ui/SelectOption';
import { SelectTrigger } from '@/shared/ui/SelectTrigger';

// Wybór kilku opcji naraz: lista zostaje otwarta, a przycisk pokazuje ich liczbę.
// values to tablica wybranych value, onChange dostaje nową. Bez opcji wyłączony.
// searchable pozwala pisać w polu i zawęża listę do pasujących opcji
export function MultiSelect({
  label,
  options,
  values,
  onChange,
  searchable = false,
  noResults = 'Brak wyników',
  ...props
}) {
  const [text, setText] = useState('');
  const isSelected = (option) => values.includes(option.value);
  const count = options.filter(isSelected).length;
  const shown = options.filter((option) => matchesText(option.label, text));
  const { open, openList, listId, triggerProps, optionProps } = useListbox({
    count: shown.length,
    start: shown.findIndex(isSelected),
    onChoose: toggle,
    onClose: () => setText(''),
    typing: searchable,
  });

  function toggle(index) {
    const chosen = shown[index];
    const next = options.filter(
      (option) => isSelected(option) !== (option === chosen),
    );
    onChange(next.map((option) => option.value));
    if (!text) return;
    // po wyborze znów cała lista, żeby od razu szukać następnej opcji
    setText('');
    openList(options.indexOf(chosen));
  }

  // po każdej literze podświetla pierwszą pasującą opcję
  function handleType(event) {
    setText(event.target.value);
    openList(0);
  }

  const Trigger = searchable ? SelectInput : SelectTrigger;

  return (
    <div className="relative">
      <Trigger
        aria-label={count > 0 ? `${label} (${count})` : label}
        disabled={options.length === 0}
        {...triggerProps}
        {...(searchable && { value: text, onChange: handleType })}
        {...props}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{label}</span>
          {count > 0 && <Badge>{count}</Badge>}
        </span>
      </Trigger>
      {open && (
        <SelectList
          id={listId}
          aria-label={label}
          aria-multiselectable
          className="w-max max-w-80 min-w-full"
        >
          {shown.map((option, index) => (
            <SelectOption
              key={option.value}
              label={option.label}
              selected={isSelected(option)}
              {...optionProps(index)}
            />
          ))}
          {shown.length === 0 && (
            <li className="px-2 py-1.5 text-muted">{noResults}</li>
          )}
        </SelectList>
      )}
    </div>
  );
}
