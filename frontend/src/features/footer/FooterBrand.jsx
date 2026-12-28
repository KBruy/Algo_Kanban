import { Logo } from '@/shared/ui/Logo';

// Logo, nazwa i autorzy z rokiem powstania
export function FooterBrand() {
  return (
    <div className="flex items-center gap-3">
      <Logo className="size-7" />
      <p className="text-xs text-muted">
        <span className="font-semibold text-foreground">Algo Kanban</span> · ©
        2026 Krystian Bury i Monika Świgost dla KN Algo
      </p>
    </div>
  );
}
