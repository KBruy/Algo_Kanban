import { useRequest } from '@/shared/api/useRequest';

// Panele kategorii gotowe do wyświetlenia. Backend daje osobno listę kolumn,
// a w panelu karty pod id kolumny i samo pm_id, więc tu to łączymy.
// Przy filtrowaniu (query) zostają tylko panele, w których coś znaleziono
export function useBoard(categoryId, query) {
  const board = useRequest(`/categories/${categoryId}/board?${query}`);
  const people = useRequest('/members');
  const members = people.data?.members;

  const loading = board.loading || people.loading;
  const error = board.error || people.error;
  if (!board.data || !members) return { panels: [], members, loading, error };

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
  return { panels: query ? found : panels, members, loading, error };
}
