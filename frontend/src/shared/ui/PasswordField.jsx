import { useId, useState } from 'react';

import { EyeIcon } from '@/shared/icons/EyeIcon';
import { EyeOffIcon } from '@/shared/icons/EyeOffIcon';
import { Field } from '@/shared/ui/Field';
import { Input } from '@/shared/ui/Input';

export function PasswordField({ label, error, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <Field id={id} label={label} error={error}>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="pr-11"
          {...props}
        />
        <button
          type="button"
          aria-label={visible ? 'Ukryj hasło' : 'Pokaż hasło'}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </Field>
  );
}
