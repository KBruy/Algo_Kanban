import { useState } from 'react';

import { Button } from '@/shared/ui/Button';
import { HoldButton } from '@/shared/ui/HoldButton';
import { Text } from '@/shared/ui/Text';

export const title = 'Przyciski';

export function Preview() {
  const [confirmed, setConfirmed] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button>Zapisz</Button>
        <Button variant="outline">Anuluj</Button>
        <Button variant="link">Zobacz więcej</Button>
        <Button variant="danger">Usuń</Button>
        <Button disabled>Nieaktywny</Button>
      </div>
      <div className="flex items-center gap-4">
        <Button size="small">Zapisz</Button>
        <Button size="small" variant="outline">
          Anuluj
        </Button>
        <Button size="small" variant="link">
          Zobacz więcej
        </Button>
        <Button size="small" variant="danger">
          Usuń
        </Button>
        <Button size="small" disabled>
          Nieaktywny
        </Button>
      </div>
      <div className="flex items-center gap-4">
        <HoldButton onConfirm={() => setConfirmed(confirmed + 1)}>
          Przytrzymaj
        </HoldButton>
        <Text size="small" tone="muted">
          Potwierdzono: {confirmed}
        </Text>
      </div>
    </div>
  );
}
