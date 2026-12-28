// Puste miejsce na osobę: przerywany okrąg ze znakiem zapytania
export function EmptyAvatar({ label }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-muted text-xs font-semibold text-muted"
    >
      ?
    </span>
  );
}
