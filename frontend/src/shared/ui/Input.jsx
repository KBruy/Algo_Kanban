// Samo pole; ramka błędu pojawia się przy aria-invalid
export function Input({ className = '', ...props }) {
  return (
    <input
      className={`h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 outline-hidden transition placeholder:text-muted hover:border-foreground focus:border-accent focus:ring-3 focus:ring-accent/20 disabled:cursor-not-allowed disabled:border-border disabled:bg-hatched disabled:text-muted aria-invalid:border-error aria-invalid:focus:ring-error/20 ${className}`}
      {...props}
    />
  );
}
