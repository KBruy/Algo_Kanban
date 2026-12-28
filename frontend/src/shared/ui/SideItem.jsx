// Wybrana: tło w kolorze akcentu i pionowa kreska z lewej
const ACTIVE =
  'bg-accent/15 font-semibold text-accent before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-accent';

// Pozycja bocznego menu; active podświetla wybraną
export function SideItem({ active = false, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex h-10 w-full shrink-0 cursor-pointer items-center rounded-lg px-3 text-left font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${active ? ACTIVE : 'hover:bg-hover'}`}
    >
      <span className="truncate">{children}</span>
    </button>
  );
}
