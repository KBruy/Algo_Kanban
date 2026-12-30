import { MultiSelect } from '@/shared/ui/MultiSelect';

// Filtr z listą opcji; options są puste, dopóki się nie wczytają,
// a wyłączony jest dopiero wtedy, gdy naprawdę nie ma z czego wybrać
export function FilterSelect({ filters, name, label, options, ...props }) {
  return (
    <div className="w-40">
      <MultiSelect
        label={label}
        options={options ?? []}
        disabled={options?.length === 0}
        values={filters.get(name)}
        onChange={(values) => filters.change(name, values)}
        {...props}
      />
    </div>
  );
}
