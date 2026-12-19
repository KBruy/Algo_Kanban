const VARIANTS = {
  primary:
    'border-transparent bg-primary text-primary-foreground enabled:hover:opacity-85',
  outline: 'border-border bg-surface enabled:hover:border-foreground',
  link: 'border-transparent text-accent enabled:hover:underline',
  danger:
    'border-transparent bg-danger text-danger-foreground enabled:hover:opacity-85',
};

const SIZES = {
  small: 'h-8 px-3 text-sm',
  medium: 'h-10 px-4',
};

// className zmienia układ, np. w-full
export function Button({
  variant = 'primary',
  size = 'medium',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:border-border disabled:bg-hatched disabled:text-muted ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
