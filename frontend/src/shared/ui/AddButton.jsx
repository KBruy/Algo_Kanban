import { PlusIcon } from '@/shared/icons/PlusIcon';

// Kształt jak rzeczy obok: okrąg przy avatarach, plakietka przy tagach
const SHAPES = {
  circle: 'size-7 rounded-full',
  badge: 'h-6 rounded-md px-2',
};

// Plus w przerywanej ramce; children to napis obok, label to dymek
export function AddButton({ label, shape = 'circle', children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex cursor-pointer items-center gap-2 rounded-md text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-expanded:text-accent"
      {...props}
    >
      <span
        className={`inline-flex items-center justify-center border border-dashed border-current ${SHAPES[shape]}`}
      >
        <PlusIcon />
      </span>
      {children}
    </button>
  );
}
