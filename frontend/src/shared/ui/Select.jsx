import { useId, useState } from 'react';

import { ChevronIcon } from '@/shared/icons/ChevronIcon';
import { CONTROL } from '@/shared/styles/control';
import { SelectOption } from '@/shared/ui/SelectOption';

// options: [{ value, label }]; onChange dostaje samo value
export function Select({
  id,
  options,
  value,
  onChange,
  placeholder = 'Wybierz',
  ...props
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((option) => option.value === value);

  function openList() {
    setActive(Math.max(selected, 0));
    setOpen(true);
  }

  function choose(index) {
    if (options[index]) onChange(options[index].value);
    setOpen(false);
  }

  function handleClick(event) {
    event.currentTarget.focus(); // Safari nie robi tego sam
    if (!open) openList();
    // detail 0 to Enter albo spacja, a nie mysz
    else if (event.detail === 0) choose(active);
    else setOpen(false);
  }

  function handleKeyDown(event) {
    const last = options.length - 1;
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };

    if (event.key === 'Escape') setOpen(false);
    if (!(event.key in moves)) return;
    event.preventDefault();
    if (open) setActive(moves[event.key]);
    else openList();
  }

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
        className={`flex h-10 cursor-pointer items-center justify-between gap-2 text-left aria-expanded:border-accent aria-expanded:ring-3 aria-expanded:ring-accent/20 ${CONTROL}`}
        {...props}
      >
        <span className={`truncate ${selected < 0 ? 'text-muted' : ''}`}>
          {options[selected]?.label ?? placeholder}
        </span>
        <ChevronIcon className="size-5 shrink-0" />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          // bez tego klik zabrałby fokus i zamknął listę przed wyborem
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-10 mt-1.5 max-h-60 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          {options.map((option, index) => (
            <SelectOption
              key={option.value}
              id={`${listId}-${index}`}
              label={option.label}
              active={index === active}
              selected={index === selected}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
