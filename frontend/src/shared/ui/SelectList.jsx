// Rozwinięta lista pod przyciskiem; className ustala jej szerokość
export function SelectList({ className = 'w-full', children, ...props }) {
  return (
    <ul
      role="listbox"
      // bez tego klik zabrałby fokus i zamknął listę przed wyborem
      onMouseDown={(event) => event.preventDefault()}
      className={`absolute z-10 mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-lg ${className}`}
      {...props}
    >
      {children}
    </ul>
  );
}
