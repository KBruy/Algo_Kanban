import { useSession } from '@/features/auth/useSession';
import { formatDate } from '@/shared/lib/dates';
import { Modal } from '@/shared/ui/Modal';
import { RemoveButton } from '@/shared/ui/RemoveButton';

// Podgląd zdjęcia. Usuwa je ten, kto je dodał, albo admin (tak samo w backendzie)
export function PhotoWindow({ photo, members, onRemove, onClose }) {
  const { user } = useSession();
  const author = members.find(
    ({ user_id }) => user_id === photo.uploaded_by_id,
  );
  const canRemove = user.role === 'admin' || user.id === photo.uploaded_by_id;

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
            <RemoveButton
              title="Usunąć zdjęcie?"
              description="Zdjęcie zniknie z zadania i nie da się go przywrócić."
              onRemove={() => onRemove(photo.id)}
            >
              Usuń zdjęcie
            </RemoveButton>
          </div>
        )}
      </div>
    </Modal>
  );
}
