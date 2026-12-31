import { useMultiSelect } from '@/shared/lib/useMultiSelect';
import { Badge } from '@/shared/ui/Badge';
import { MultiSelectList } from '@/shared/ui/MultiSelectList';
import { SelectInput } from '@/shared/ui/SelectInput';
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
  const select = useMultiSelect({
    options,
    values,
    onChange,
    typing: searchable,
  });
  const count = options.filter(select.isSelected).length;
  const Trigger = searchable ? SelectInput : SelectTrigger;

  return (
    <div className="relative">
      <Trigger
        aria-label={count > 0 ? `${label} (${count})` : label}
        disabled={options.length === 0}
        {...select.triggerProps}
        {...(searchable && select.typeProps)}
        {...props}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{label}</span>
          {count > 0 && <Badge>{count}</Badge>}
        </span>
      </Trigger>
      {select.open && (
        <MultiSelectList
          select={select}
          label={label}
          noResults={noResults}
          className="w-max max-w-80 min-w-full"
        />
      )}
    </div>
  );
}
