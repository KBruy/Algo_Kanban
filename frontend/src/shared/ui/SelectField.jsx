import { useId } from 'react';

import { Field } from '@/shared/ui/Field';
import { Select } from '@/shared/ui/Select';

export function SelectField({ label, error, hint, ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <Select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        {...props}
      />
    </Field>
  );
}
