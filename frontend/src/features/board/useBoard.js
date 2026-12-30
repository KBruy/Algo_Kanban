import { useRequest } from '@/shared/api/useRequest';

// Panele kategorii gotowe do wyświetlenia. Backend daje osobno listę kolumn,
// a w panelu karty pod id kolumny i samo pm_id, więc tu to łączymy
export function useBoard(categoryId) {
  const board = useRequest(`/categories/${categoryId}/board`);
  const members = useRequest('/members');

  const loading = board.loading || members.loading;
  const error = board.error || members.error;
  if (loading || error) return { panels: [], loading, error };

  const panels = board.data.panels.map((panel) => ({
    ...panel,
    pm: members.data.members.find(({ user_id }) => user_id === panel.pm_id),
    columns: board.data.columns.map((column) => ({
      ...column,
      cards: panel.columns[column.id],
    })),
  }));
  return { panels, loading, error };
}
