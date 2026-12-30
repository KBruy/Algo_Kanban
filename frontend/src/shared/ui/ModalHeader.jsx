import { CloseIcon } from '@/shared/icons/CloseIcon';
import { Heading } from '@/shared/ui/Heading';
import { IconButton } from '@/shared/ui/IconButton';

export function ModalHeader({ id, title, onClose }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div id={id} className="min-w-0 wrap-anywhere">
        <Heading level={2}>{title}</Heading>
      </div>
      <IconButton label="Zamknij" onClick={onClose}>
        <CloseIcon />
      </IconButton>
    </div>
  );
}
