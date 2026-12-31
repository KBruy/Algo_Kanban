import { useState } from 'react';

import { PhotoThumb } from '@/features/card/PhotoThumb';
import { PhotoWindow } from '@/features/card/PhotoWindow';
import { MAX_PHOTOS, usePhotos } from '@/features/card/usePhotos';
import { usePasteImages } from '@/shared/lib/usePasteImages';
import { Box } from '@/shared/ui/Box';
import { FileTile } from '@/shared/ui/FileTile';
import { Heading } from '@/shared/ui/Heading';
import { RequestMessage } from '@/shared/ui/RequestMessage';
import { Text } from '@/shared/ui/Text';

const TILE = 'h-28 w-40';

// Zdjęcia karty: miniatury i kafelek do dodawania z dysku albo ze schowka
export function CardPhotos({ cardId, members }) {
  const { photos, error, adding, addError, add, remove } = usePhotos(cardId);
  const [openId, setOpenId] = useState(null);
  const opened = photos?.find(({ id }) => id === openId);
  usePasteImages((files) => photos && add(files));

  return (
    <Box>
      <section className="space-y-3">
        <Heading level={3}>
          Zdjęcia{photos && ` (${photos.length}/${MAX_PHOTOS})`}
        </Heading>
        {photos ? (
          <div className="flex flex-wrap gap-3">
            {photos.map((photo) => (
              <PhotoThumb
                key={photo.id}
                photo={photo}
                className={TILE}
                onOpen={() => setOpenId(photo.id)}
              />
            ))}
            {photos.length < MAX_PHOTOS && (
              <FileTile
                accept="image/jpeg,image/png,image/webp"
                multiple
                onSelect={add}
                className={TILE}
              >
                {adding > 0 ? 'Dodawanie…' : 'Dodaj lub wklej (Ctrl+V)'}
              </FileTile>
            )}
          </div>
        ) : (
          <RequestMessage loading={!error} error={error} />
        )}
        {addError && (
          <Text size="small" tone="error" role="alert">
            {addError}
          </Text>
        )}
      </section>
      {opened && (
        <PhotoWindow
          key={openId}
          photo={opened}
          members={members}
          onRemove={remove}
          // po animacji zamykania może być już otwarte następne zdjęcie
          onClose={() => setOpenId((now) => (now === openId ? null : now))}
        />
      )}
    </Box>
  );
}
