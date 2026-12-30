import { useRequest } from '@/shared/api/useRequest';

// Panele kategorii gotowe do wyświetlenia. Backend daje osobno listę kolumn,
// a w panelu karty pod id kolumny i samo pm_id, więc tu to łączymy.
// Przy filtrowaniu zostają tylko panele, w których coś znaleziono
export function useBoard(categoryId, { q }) {
  const query = new URLSearchParams(q && { q });
  const board = useRequest(`/categories/${categoryId}/board?${query}`);
  const members = useRequest('/members');

  const loading = board.loading || members.loading;
  const error = board.error || members.error;
  if (!board.data || !members.data) return { panels: [], loading, error };

  const panels = board.data.panels.map((panel) => ({
    ...panel,
    pm: members.data.members.find(({ user_id }) => user_id === panel.pm_id),
    columns: board.data.columns.map((column) => ({
      ...column,
      cards: panel.columns[column.id],
    })),
  }));
  const found = panels.filter(({ columns }) =>
    columns.some(({ cards }) => cards.length > 0),
  );
  return { panels: q ? found : panels, loading, error };
}
