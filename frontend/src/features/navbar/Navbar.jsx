export function Navbar({ children }) {
  return (
    <header className="flex min-h-16 flex-wrap items-center gap-x-8 gap-y-2 border-b border-border bg-surface px-6 py-2">
      {children}
    </header>
  );
}
