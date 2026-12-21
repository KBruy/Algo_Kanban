import { ChevronIcon } from '@/shared/icons/ChevronIcon';

// Strzałka w dół, a po zwinięciu obraca się w prawo
export function ExpandArrow({ open }) {
  return (
    <ChevronIcon
      className={`size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? '' : '-rotate-90'}`}
    />
  );
}
