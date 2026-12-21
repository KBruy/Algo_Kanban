const SIZES = {
  base: 'text-base',
  small: 'text-sm',
  tiny: 'text-xs',
};

const TONES = {
  default: 'text-foreground',
  muted: 'text-muted',
  success: 'text-success',
  error: 'text-error',
};

export function Text({ size = 'base', tone = 'default', children, ...props }) {
  return (
    <p className={`${SIZES[size]} ${TONES[tone]}`} {...props}>
      {children}
    </p>
  );
}
