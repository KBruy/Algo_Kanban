import { useSave } from '@/shared/lib/useSave';
import { SelectField } from '@/shared/ui/SelectField';

// Lista, która zapisuje wybór od razu
export function CardSelect({ label, options, value, onSave }) {
  const field = useSave(value, onSave);

  return (
    <SelectField
      label={label}
      options={options}
      value={field.value}
      onChange={field.save}
      error={field.error}
    />
  );
}
