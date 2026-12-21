import { useId } from 'react';

import { Field } from '@/shared/ui/Field';
import { Input } from '@/shared/ui/Input';

export function TextField({ label, error, ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </Field>
  );
}
