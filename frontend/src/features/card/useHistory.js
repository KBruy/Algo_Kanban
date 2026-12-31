import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';

// Komentarze i zmiany karty od najnowszych; reload po każdej zmianie karty
export function useHistory(cardId) {
  const { data, error, reload } = useRequest(`/cards/${cardId}/history`);

  async function send(url, options) {
    await request(url, options);
    await reload();
  }

  return {
    entries: data?.toReversed(),
    error,
    reload,
    addComment: (content) =>
      send(`/cards/${cardId}/comments`, { method: 'POST', body: { content } }),
    editComment: (id, content) =>
      send(`/comments/${id}`, { method: 'PATCH', body: { content } }),
    removeComment: (id) => send(`/comments/${id}`, { method: 'DELETE' }),
  };
}
