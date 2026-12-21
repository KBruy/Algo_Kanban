import { useEffect, useRef } from 'react';

import { CheckIcon } from '@/shared/icons/CheckIcon';

export function SelectOption({ id, label, active, selected, ...props }) {
  const ref = useRef(null);

  // Przy wybieraniu strzałkami długa lista przewija się sama
  useEffect(() => {
    if (active) ref.current.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <li
      ref={ref}
      id={id}
      role="option"
      aria-selected={selected}
      className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 ${active ? 'bg-accent/10' : ''}`}
      {...props}
    >
      {label}
      {selected && <CheckIcon className="size-4 shrink-0" />}
    </li>
  );
}
