import { useId } from 'react';

import { Field } from '@/shared/ui/Field';
import { Select } from '@/shared/ui/Select';

export function SelectField({ label, error, ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <Select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </Field>
  );
}
