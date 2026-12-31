import { useSave } from '@/shared/lib/useSave';
import { SelectField } from '@/shared/ui/SelectField';

// Lista, która zapisuje wybór od razu; locked to powód, dla którego jest wyłączona
export function CardSelect({ value, onSave, locked, ...props }) {
  const field = useSave(value, onSave);

  return (
    <SelectField
      value={field.value}
      onChange={field.save}
      error={field.error}
      disabled={Boolean(locked)}
      hint={locked}
      {...props}
    />
  );
}
