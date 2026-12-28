import { Box } from '@/shared/ui/Box';
import { Logo } from '@/shared/ui/Logo';

// Wspólny układ ekranów logowania: logo i nazwa nad jednym okienkiem
export function AuthLayout({ subtitle, children }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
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
