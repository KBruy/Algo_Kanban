import { request } from '@/shared/api/client';
import { useRequest } from '@/shared/api/useRequest';

// Panele kategorii gotowe do wyświetlenia; shown to te, które zostają po filtrach.
// Backend daje osobno listę kolumn,
// a w panelu karty pod id kolumny i samo pm_id, więc tu to łączymy.
// Przy filtrowaniu (query) zostają tylko panele, w których coś znaleziono
export function useBoard(categoryId, query) {
  const board = useRequest(`/categories/${categoryId}/board?${query}`);
  const people = useRequest('/members');
  const members = people.data?.members;

  // błąd (np. karta bez osoby) leci dalej i pokazuje go panel
  async function moveCard(cardId, columnId, position) {
    await request(`/cards/${cardId}/move`, {
      method: 'POST',
      body: { column_id: columnId, position },
    });
    await board.reload();
  }

  const loading = board.loading || people.loading;
  const error = board.error || people.error;
  const rest = { members, moveCard, reload: board.reload, loading, error };
  if (!board.data || !members) return { panels: [], shown: [], ...rest };

  const panels = board.data.panels.map((panel) => ({
    ...panel,
    pm: members.find(({ user_id }) => user_id === panel.pm_id),
    columns: board.data.columns.map((column) => ({
      ...column,
      cards: panel.columns[column.id],
    })),
  }));
  const found = panels.filter(({ columns }) =>
    columns.some(({ cards }) => cards.length > 0),
  );
  return {
    panels,
    shown: query ? found : panels,
    columns: board.data.columns,
    ...rest,
  };
}
