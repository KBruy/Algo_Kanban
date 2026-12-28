const TONES = {
  neutral: 'bg-hover text-foreground',
  danger: 'bg-danger/15 text-error',
  // sama ramka, np. numer karty
  outline: 'border border-border text-foreground',
};

// Mała plakietka, np. priorytet albo numer karty
export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
