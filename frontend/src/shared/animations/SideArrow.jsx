import { ChevronIcon } from '@/shared/icons/ChevronIcon';

// Strzałka w lewo (schowaj), a po schowaniu obraca się w prawo (rozwiń)
export function SideArrow({ open }) {
  return (
    <ChevronIcon
      className={`size-5 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-90' : '-rotate-90'}`}
    />
  );
}
