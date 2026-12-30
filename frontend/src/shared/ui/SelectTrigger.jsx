import { ChevronIcon } from '@/shared/icons/ChevronIcon';
import { CONTROL } from '@/shared/styles/control';

// Przycisk ze strzałką, który otwiera listę wyboru
export function SelectTrigger({ children, ...props }) {
  return (
    <button
      className={`flex h-10 cursor-pointer items-center justify-between gap-2 text-left aria-expanded:border-accent aria-expanded:ring-3 aria-expanded:ring-accent/20 ${CONTROL}`}
      {...props}
    >
      {children}
      <ChevronIcon className="size-5 shrink-0" />
    </button>
  );
}
