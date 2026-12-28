// Płynna zmiana szerokości między openWidth a closedWidth, np. w-60 i w-14
export function SlideWidth({ open, openWidth, closedWidth, children }) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden transition-[width] duration-300 motion-reduce:transition-none ${open ? openWidth : closedWidth}`}
    >
      {children}
    </div>
  );
}
