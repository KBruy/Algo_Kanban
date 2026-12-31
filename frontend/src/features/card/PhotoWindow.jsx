import { useState } from 'react';

import { useSession } from '@/features/auth/useSession';
import { formatDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { Modal } from '@/shared/ui/Modal';
import { Text } from '@/shared/ui/Text';

// Podgląd zdjęcia. Usuwa je ten, kto je dodał, albo admin (tak samo w backendzie)
export function PhotoWindow({ photo, members, onRemove, onClose }) {
  const { user } = useSession();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const author = members.find(
    ({ user_id }) => user_id === photo.uploaded_by_id,
  );
  const canRemove = user.role === 'admin' || user.id === photo.uploaded_by_id;

  async function handleRemove() {
    setError('');
    try {
      await onRemove(photo.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal
      title={photo.original_name}
      subtitle={[
        author && `${author.first_name} ${author.last_name}`,
        formatDate(photo.created_at),
      ]
        .filter(Boolean)
        .join(' · ')}
      onClose={onClose}
    >
      <div className="flex h-full flex-col gap-4">
        <img
          src={`/uploads/${photo.file_path}`}
          alt={photo.original_name}
          className="min-h-0 flex-1 object-contain"
        />
        {canRemove && (
          <div className="flex items-center justify-end gap-4">
            {error && (
              <Text size="small" tone="error" role="alert">
                {error}
              </Text>
            )}
            <Button variant="outline" onClick={() => setAsking(true)}>
              Usuń zdjęcie
            </Button>
          </div>
        )}
      </div>
      {asking && (
        <ConfirmModal
          title="Usunąć zdjęcie?"
          action="Usuń"
          onConfirm={handleRemove}
          onClose={() => setAsking(false)}
        >
          Zdjęcie zniknie z zadania i nie da się go przywrócić.
        </ConfirmModal>
      )}
    </Modal>
  );
}
