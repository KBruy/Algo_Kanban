// Kółko suwaka: rozciąga się przy wciśnięciu i przesuwa po włączeniu.
// Stan bierze z przycisku nad nim, który musi mieć klasę group i aria-checked
export function SquashKnob({ children }) {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] group-active:w-8 group-aria-checked:translate-x-6 group-aria-checked:bg-surface group-aria-checked:text-foreground group-active:group-aria-checked:translate-x-4 motion-reduce:transition-none">
      {children}
    </span>
  );
}
