import { SquashKnob } from '@/shared/animations/SquashKnob';

// children to ikona w kółku
export function Switch({ label, checked, onChange, children }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={() => onChange(!checked)}
      className="group inline-flex h-8 w-14 cursor-pointer items-center rounded-full border border-border bg-surface px-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-checked:border-accent aria-checked:bg-accent"
    >
      <SquashKnob>{children}</SquashKnob>
    </button>
  );
}
