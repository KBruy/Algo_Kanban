import { useState } from 'react';

import { Collapse } from '@/shared/animations/Collapse';
import { ExpandArrow } from '@/shared/animations/ExpandArrow';
import { Box } from '@/shared/ui/Box';
import { Heading } from '@/shared/ui/Heading';
import { HorizontalScroll } from '@/shared/ui/HorizontalScroll';

// extra stoi zaraz za tytułem (np. link do repo), actions po prawej stronie paska
export function Panel({ title, extra, actions, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Box size="small">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Heading level={2}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="flex cursor-pointer items-center gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ExpandArrow open={open} />
              {title}
            </button>
          </Heading>
          {extra}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-3">{actions}</div>
        )}
      </div>
      <Collapse open={open}>
        <div className="mt-3">
          <HorizontalScroll>{children}</HorizontalScroll>
        </div>
      </Collapse>
    </Box>
  );
}
