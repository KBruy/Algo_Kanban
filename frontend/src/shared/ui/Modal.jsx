import { useId } from 'react';

import { PopDialog } from '@/shared/animations/PopDialog';
import { useDialog } from '@/shared/lib/useDialog';
import { ModalHeader } from '@/shared/ui/ModalHeader';

// Małe okno ma wysokość treści, duże zawsze zajmuje większość strony
const SIZES = {
  small: { width: 'max-w-md', height: 'max-h-[90dvh]' },
  large: { width: 'max-w-[min(90vw,100rem)]', height: 'h-[90dvh]' },
};

// Okno na środku strony. Jest otwarte, dopóki rodzic je wyświetla:
// {open && <Modal title="…" onClose={() => setOpen(false)}>…</Modal>}
// children może być funkcją, która dostaje close, np. dla przycisku „Anuluj”
// canClose może zatrzymać zamykanie, np. gdy są niezapisane zmiany
export function Modal({
  title,
  subtitle,
  size = 'large',
  canClose,
  onClose,
  children,
}) {
  const titleId = useId();
  const { close, dialogProps } = useDialog(onClose, canClose);

  return (
    <PopDialog
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] rounded-xl border border-border bg-surface text-foreground shadow-xl ${SIZES[size].width}`}
      {...dialogProps}
    >
      <div className={`flex flex-col ${SIZES[size].height}`}>
        <ModalHeader
          id={titleId}
          title={title}
          subtitle={subtitle}
          onClose={close}
        />
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {typeof children === 'function' ? children(close) : children}
        </div>
      </div>
    </PopDialog>
  );
}
