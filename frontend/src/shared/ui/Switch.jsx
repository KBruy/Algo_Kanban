// children to ikona w kółku; przy wciśnięciu kółko się rozciąga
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
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] group-active:w-8 group-aria-checked:translate-x-6 group-aria-checked:bg-surface group-aria-checked:text-foreground group-active:group-aria-checked:translate-x-4 motion-reduce:transition-none">
        {children}
      </span>
    </button>
  );
}
