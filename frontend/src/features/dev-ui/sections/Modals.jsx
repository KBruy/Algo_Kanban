import { useState } from 'react';

import { Button } from '@/shared/ui/Button';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { Modal } from '@/shared/ui/Modal';
import { Text } from '@/shared/ui/Text';

export const title = 'Okna';

const PARAGRAPHS = Array.from({ length: 20 }, (_, index) => index + 1);

export function Preview() {
  const [shown, setShown] = useState(null);
  const hide = () => setShown(null);

  return (
    <div className="flex gap-4">
      <Button variant="outline" onClick={() => setShown('large')}>
        Duże okno
      </Button>
      <Button variant="outline" onClick={() => setShown('small')}>
        Okno z potwierdzeniem
      </Button>

      {shown === 'large' && (
        <Modal title="Dokumentacja README" onClose={hide}>
          <div className="space-y-4">
            {PARAGRAPHS.map((number) => (
              <Text key={number}>
                Akapit {number}. Długa treść przewija się w środku okna, a tytuł
                i przycisk zamykania zostają na górze.
              </Text>
            ))}
          </div>
        </Modal>
      )}

      {shown === 'small' && (
        <ConfirmModal
          title="Usunąć zadanie?"
          action="Usuń"
          onConfirm={hide}
          onClose={hide}
        >
          Tej operacji nie da się cofnąć.
        </ConfirmModal>
      )}
    </div>
  );
}
