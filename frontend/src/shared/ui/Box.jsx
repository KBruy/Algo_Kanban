const SIZES = {
  small: 'rounded-lg p-3',
  medium: 'rounded-xl p-5',
  large: 'rounded-2xl p-8',
};

// Szerokość bierze z rodzica, wysokość z treści; className zmienia układ, np. w-80, h-full
export function Box({ size = 'medium', className = '', children, ...props }) {
  return (
    <div
      className={`min-w-0 border border-border bg-surface wrap-anywhere ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
