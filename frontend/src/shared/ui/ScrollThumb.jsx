// Własny poziomy pasek: size i offset to ułamki 0–1 szerokości toru
export function ScrollThumb({ size, offset, active, onPointerDown }) {
  return (
    <div aria-hidden="true" className="group absolute inset-x-0 bottom-0 h-1.5">
      <div
        onPointerDown={onPointerDown}
        style={{
          width: `${size * 100}%`,
          left: `${offset * (1 - size) * 100}%`,
        }}
        className={`absolute inset-y-0 cursor-grab touch-none rounded-full transition-colors duration-300 group-hover:bg-muted/45 active:cursor-grabbing ${active ? 'bg-muted/45' : 'bg-muted/25'}`}
      />
    </div>
  );
}
