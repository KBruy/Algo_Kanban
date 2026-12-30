import { Box } from '@/shared/ui/Box';
import { Logo } from '@/shared/ui/Logo';
import { ThemeToggle } from '@/shared/ui/ThemeToggle';

// Wspólny układ ekranów logowania: logo i nazwa nad jednym okienkiem,
// przełącznik motywu w rogu, bo tu nie ma navbara
export function AuthLayout({ subtitle, children }) {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo className="size-16" />
        <h1 className="text-3xl font-bold">Algo Kanban</h1>
        <p className="text-muted">{subtitle}</p>
      </div>
      <Box layer="surface" className="w-full max-w-sm">
        {children}
      </Box>
    </main>
  );
}
