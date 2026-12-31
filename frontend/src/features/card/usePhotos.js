import { useState } from 'react';

import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';

// Tyle zdjęć na kartę przyjmuje backend
export const MAX_PHOTOS = 10;

// Zdjęcia karty; error to błąd wczytania, a addError to błędy dodawania
export function usePhotos(cardId) {
  const path = `/cards/${cardId}/attachments`;
  const { data, error, reload } = useRequest(path);
  const [adding, setAdding] = useState(0);
  const [addError, setAddError] = useState('');

  // po kolei, żeby zdjęcia zostały w wybranej kolejności
  async function add(files) {
    const accepted = files.slice(0, MAX_PHOTOS - data.length);
    const errors = [];
    setAddError('');
    setAdding((count) => count + accepted.length);
    for (const file of accepted) {
      try {
        await request(path, { method: 'POST', file });
        await reload();
      } catch (err) {
        errors.push(`${file.name}: ${err.message}`);
      }
      setAdding((count) => count - 1);
    }
    if (files.length > accepted.length) {
      errors.push(`Karta mieści najwyżej ${MAX_PHOTOS} zdjęć`);
    }
    setAddError(errors.join('. '));
  }

  async function remove(id) {
    await request(`/attachments/${id}`, { method: 'DELETE' });
    setAddError('');
    await reload();
  }

  return { photos: data, error, adding, addError, add, remove };
}
