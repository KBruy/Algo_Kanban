import { useListbox } from '@/shared/lib/useListbox';
import { SelectList } from '@/shared/ui/SelectList';
import { SelectOption } from '@/shared/ui/SelectOption';
import { SelectTrigger } from '@/shared/ui/SelectTrigger';

// options: [{ value, label }]; onChange dostaje samo value
export function Select({
  options,
  value,
  onChange,
  placeholder = 'Wybierz',
  ...props
}) {
  const selected = options.findIndex((option) => option.value === value);
  const { open, listId, triggerProps, optionProps } = useListbox({
    count: options.length,
    start: selected,
    onChoose: (index) => onChange(options[index].value),
    closeOnChoose: true,
  });

  return (
    <div className="relative">
      <SelectTrigger {...triggerProps} {...props}>
        <span className={`truncate ${selected < 0 ? 'text-muted' : ''}`}>
          {options[selected]?.label ?? placeholder}
        </span>
      </SelectTrigger>
      {open && (
        <SelectList id={listId}>
          {options.map((option, index) => (
            <SelectOption
              key={option.value}
              label={option.label}
              selected={index === selected}
              {...optionProps(index)}
            />
          ))}
        </SelectList>
      )}
    </div>
  );
}
