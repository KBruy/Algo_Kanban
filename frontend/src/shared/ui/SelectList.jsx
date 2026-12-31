// Rozwinięta lista; className ustala jej szerokość.
// floating: unosi się pod przyciskiem, bez tego leży wewnątrz menu (AddMenu)
const FLOATING =
  'absolute z-10 mt-1.5 rounded-lg border border-border bg-surface shadow-lg';

export function SelectList({
  floating = true,
  className = 'w-full',
  children,
  ...props
}) {
  return (
    <ul
      role="listbox"
      // bez tego klik zabrałby fokus i zamknął listę przed wyborem
      onMouseDown={(event) => event.preventDefault()}
      className={`max-h-60 overflow-y-auto p-1 ${floating ? FLOATING : ''} ${className}`}
      {...props}
    >
      {children}
    </ul>
  );
}
