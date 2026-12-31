import { SelectList } from '@/shared/ui/SelectList';
import { SelectOption } from '@/shared/ui/SelectOption';

// Opcje z zaznaczeniami; select to wynik useMultiSelect
export function MultiSelectList({ select, label, noResults, ...props }) {
  return (
    <SelectList
      id={select.listId}
      aria-label={label}
      aria-multiselectable
      {...props}
    >
      {select.shown.map((option, index) => (
        <SelectOption
          key={option.value}
          label={option.label}
          selected={select.isSelected(option)}
          {...select.optionProps(index)}
        />
      ))}
      {select.shown.length === 0 && (
        <li className="px-2 py-1.5 text-muted">{noResults}</li>
      )}
    </SelectList>
  );
}
