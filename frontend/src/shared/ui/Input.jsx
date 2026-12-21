import { CONTROL } from '@/shared/styles/control';

// Samo pole; ramka błędu pojawia się przy aria-invalid
export function Input({ className = '', ...props }) {
  return (
    <input
      className={`h-10 placeholder:text-muted ${CONTROL} ${className}`}
      {...props}
    />
  );
}
