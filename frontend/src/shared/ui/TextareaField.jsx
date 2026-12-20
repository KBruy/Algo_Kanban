import { useId } from 'react';

import { Field } from '@/shared/ui/Field';
import { Textarea } from '@/shared/ui/Textarea';

export function TextareaField({ label, error, ...props }) {
  const id = useId();

  return (
    <Field id={id} label={label} error={error}>
      <Textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </Field>
  );
}
