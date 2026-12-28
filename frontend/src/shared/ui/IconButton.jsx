// Kwadratowy przycisk z samą ikoną; label czyta czytnik ekranu i pokazuje dymek
export function IconButton({ label, className = '', children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
