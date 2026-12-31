import { useState } from 'react';

import { Button } from '@/shared/ui/Button';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { Text } from '@/shared/ui/Text';

// Przycisk usuwania z potwierdzeniem i błędem obok. title to pytanie w okienku,
// description mówi, co zniknie, props idą do przycisku
export function RemoveButton({
  title,
  description,
  onRemove,
  children,
  ...props
}) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');

  async function handleConfirm() {
    setError('');
    try {
      await onRemove();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      {error && (
        <Text size="small" tone="error" role="alert">
          {error}
        </Text>
      )}
      <Button variant="outline" onClick={() => setAsking(true)} {...props}>
        {children}
      </Button>
      {asking && (
        <ConfirmModal
          title={title}
          action="Usuń"
          onConfirm={handleConfirm}
          onClose={() => setAsking(false)}
        >
          {description}
        </ConfirmModal>
      )}
    </>
  );
}
