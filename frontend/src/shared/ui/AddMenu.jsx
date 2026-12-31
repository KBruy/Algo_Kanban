import { useMultiSelect } from '@/shared/lib/useMultiSelect';
import { Input } from '@/shared/ui/Input';
import { MultiSelectList } from '@/shared/ui/MultiSelectList';

// Przewija okno tak, żeby menu było widać w całości
const showWhole = (node) => node?.scrollIntoView({ block: 'nearest' });

// Menu pod AddButton: szukanie i lista z zaznaczeniami, zamyka je onClose.
// Rodzic musi mieć relative, z niego menu bierze szerokość
export function AddMenu({
  label,
  placeholder,
  options,
  values,
  onChange,
  onClose,
}) {
  const select = useMultiSelect({
    options,
    values,
    onChange,
    onClose,
    typing: true,
    startOpen: true,
  });

  return (
    <div
      ref={showWhole}
      className="absolute top-full left-0 z-10 mt-1.5 w-full scroll-my-3 rounded-lg border border-border bg-surface p-1 shadow-lg"
    >
      <Input
        autoFocus
        autoComplete="off"
        aria-label={label}
        placeholder={placeholder}
        {...select.triggerProps}
        {...select.typeProps}
      />
      <MultiSelectList
        select={select}
        label={label}
        noResults="Brak wyników"
        floating={false}
      />
    </div>
  );
}
