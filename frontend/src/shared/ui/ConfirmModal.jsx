import { Button } from '@/shared/ui/Button';
import { HoldButton } from '@/shared/ui/HoldButton';
import { Modal } from '@/shared/ui/Modal';
import { Text } from '@/shared/ui/Text';

// Pytanie przed ważną zmianą; children mówi, co się stanie,
// a action to napis na przycisku, np. „Usuń”
export function ConfirmModal({
  title,
  action = 'Wykonaj',
  onConfirm,
  onClose,
  children,
}) {
  return (
    <Modal title={title} size="small" onClose={onClose}>
      {(close) => (
        <div className="space-y-5">
          <div className="space-y-2 wrap-anywhere">
            <Text>{children}</Text>
            <Text size="small" tone="muted">
              Upewnij się, że na pewno chcesz to zrobić.
            </Text>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={close}>
              Anuluj
            </Button>
            <HoldButton
              onConfirm={() => {
                close();
                onConfirm();
              }}
            >
              {action}
            </HoldButton>
          </div>
        </div>
      )}
    </Modal>
  );
}
