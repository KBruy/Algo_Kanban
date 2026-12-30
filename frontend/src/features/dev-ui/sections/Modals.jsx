import { useState } from 'react';

import { Button } from '@/shared/ui/Button';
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
        Małe okno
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
        <Modal title="Usunąć zadanie?" size="small" onClose={hide}>
          {(close) => (
            <div className="space-y-5">
              <Text>Tej operacji nie da się cofnąć.</Text>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={close}>
                  Anuluj
                </Button>
                <Button variant="danger" onClick={close}>
                  Usuń
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
