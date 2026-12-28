// Klasa dark daje jasne teksty i ikony na granacie w obu motywach
export function Navbar({ children }) {
  return (
    <header className="dark flex min-h-16 flex-wrap items-center gap-x-8 gap-y-2 bg-navbar px-6 py-2 text-foreground shadow-md">
      {children}
    </header>
  );
}
