import { HoldFill } from '@/shared/animations/HoldFill';
import { useHold } from '@/shared/lib/useHold';
import { Button } from '@/shared/ui/Button';

// Ile ms trzeba trzymać
const DURATION = 1200;

// Przycisk do ważnych i nieodwracalnych akcji: trzeba go przytrzymać,
// aż się wypełni, i puścić. Zwykłe kliknięcie nic nie robi
export function HoldButton({ onConfirm, children, ...props }) {
  const { holding, full, holdProps } = useHold(onConfirm, DURATION);

  return (
    <Button
      variant="outline"
      title="Przytrzymaj, aby potwierdzić"
      className="relative touch-none select-none"
      {...holdProps}
      {...props}
    >
      {children}
      <HoldFill
        holding={holding}
        duration={DURATION}
        className="bg-danger text-danger-foreground"
      >
        {full ? 'Puść' : children}
      </HoldFill>
    </Button>
  );
}
