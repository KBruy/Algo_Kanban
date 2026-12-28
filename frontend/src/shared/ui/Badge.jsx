const TONES = {
  neutral: 'bg-hover text-muted',
  danger: 'bg-danger/15 text-error',
};

// Mała plakietka, np. priorytet albo numer karty
export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex h-5 items-center rounded-md px-1.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
