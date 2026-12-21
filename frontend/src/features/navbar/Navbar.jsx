// Klasa dark daje jasne teksty i ikony na granacie w obu motywach
export function Navbar({ children }) {
  return (
    <header className="dark flex h-16 items-center gap-8 bg-navbar px-6 text-foreground shadow-md">
      {children}
    </header>
  );
}
