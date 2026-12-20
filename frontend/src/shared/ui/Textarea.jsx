import { CONTROL } from '@/shared/styles/control';

// rows to wysokość na start; rośnie z treścią do max-h, potem się przewija
export function Textarea({ rows = 3, className = '', ...props }) {
  return (
    <textarea
      rows={rows}
      // 1lh to jedna linia tekstu, 1.25rem to odstępy i ramka
      style={{ minHeight: `calc(${rows} * 1lh + 1.25rem)` }}
      className={`block field-sizing-content max-h-96 resize-y py-2 placeholder:text-muted ${CONTROL} ${className}`}
      {...props}
    />
  );
}
