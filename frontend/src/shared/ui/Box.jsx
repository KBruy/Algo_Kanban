const SIZES = {
  small: 'rounded-lg p-3',
  medium: 'rounded-xl p-5',
  large: 'rounded-2xl p-8',
};

// Warstwy od spodu: panel (surface), kolumna (subtle), karta (raised)
const LAYERS = {
  surface: 'border border-border bg-surface',
  subtle: 'bg-subtle',
  raised: 'border border-border bg-raised shadow-xs',
};

// Szerokość bierze z rodzica, wysokość z treści; className zmienia układ, np. w-80, h-full
export function Box({
  size = 'medium',
  layer = 'surface',
  className = '',
  children,
  ...props
}) {
  return (
    <div
      className={`min-w-0 wrap-anywhere ${LAYERS[layer]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
