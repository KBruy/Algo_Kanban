import { useListbox } from '@/shared/lib/useListbox';
import { Badge } from '@/shared/ui/Badge';
import { SelectList } from '@/shared/ui/SelectList';
import { SelectOption } from '@/shared/ui/SelectOption';
import { SelectTrigger } from '@/shared/ui/SelectTrigger';

// Wybór kilku opcji naraz: lista zostaje otwarta, a przycisk pokazuje ich liczbę.
// values to tablica wybranych value, onChange dostaje nową. Bez opcji wyłączony
export function MultiSelect({ label, options, values, onChange, ...props }) {
  const isSelected = (option) => values.includes(option.value);
  const count = options.filter(isSelected).length;
  const { open, listId, triggerProps, optionProps } = useListbox({
    count: options.length,
    start: options.findIndex(isSelected),
    onChoose: toggle,
  });

  function toggle(index) {
    const next = options.filter(
      (option, i) => isSelected(option) !== (i === index),
    );
    onChange(next.map((option) => option.value));
  }

  return (
    <div className="relative">
      <SelectTrigger
        aria-label={count > 0 ? `${label} (${count})` : label}
        disabled={options.length === 0}
        {...triggerProps}
        {...props}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{label}</span>
          {count > 0 && <Badge>{count}</Badge>}
        </span>
      </SelectTrigger>
      {open && (
        <SelectList
          id={listId}
          aria-label={label}
          aria-multiselectable
          className="w-max max-w-80 min-w-full"
        >
          {options.map((option, index) => (
            <SelectOption
              key={option.value}
              label={option.label}
              selected={isSelected(option)}
              {...optionProps(index)}
            />
          ))}
        </SelectList>
      )}
    </div>
  );
}
