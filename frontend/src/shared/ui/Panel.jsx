import { useState } from 'react';

import { ChevronIcon } from '@/shared/icons/ChevronIcon';
import { Box } from '@/shared/ui/Box';
import { Collapse } from '@/shared/ui/Collapse';
import { Heading } from '@/shared/ui/Heading';

// actions to miejsce po prawej stronie paska, np. na przyciski
export function Panel({ title, actions, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Box size="small">
      <div className="flex items-center justify-between gap-4">
        <Heading level={2}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex cursor-pointer items-center gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ChevronIcon
              className={`size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${open ? '' : '-rotate-90'}`}
            />
            {title}
          </button>
        </Heading>
        {actions && (
          <div className="flex shrink-0 items-center gap-3">{actions}</div>
        )}
      </div>
      <Collapse open={open}>
        <div className="mt-3 overflow-x-auto border-t border-border pt-3 pb-2">
          {children}
        </div>
      </Collapse>
    </Box>
  );
}
