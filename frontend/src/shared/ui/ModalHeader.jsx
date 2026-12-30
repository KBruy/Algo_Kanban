import { CloseIcon } from '@/shared/icons/CloseIcon';
import { Heading } from '@/shared/ui/Heading';
import { IconButton } from '@/shared/ui/IconButton';
import { Text } from '@/shared/ui/Text';

export function ModalHeader({ id, title, subtitle, onClose }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div className="min-w-0 space-y-1 wrap-anywhere">
        <div id={id}>
          <Heading level={2}>{title}</Heading>
        </div>
        {subtitle && (
          <Text size="small" tone="muted">
            {subtitle}
          </Text>
        )}
      </div>
      <IconButton label="Zamknij" onClick={onClose}>
        <CloseIcon />
      </IconButton>
    </div>
  );
}
