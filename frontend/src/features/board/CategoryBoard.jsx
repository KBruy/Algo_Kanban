import { BoardFilters } from '@/features/board/BoardFilters';
import { PanelList } from '@/features/board/PanelList';
import { useBoard } from '@/features/board/useBoard';
import { useBoardFilters } from '@/features/board/useBoardFilters';
import { useRequest } from '@/shared/api/useRequest';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Filtry i otwarte panele kategorii; przy zmianie kategorii montowane od nowa (key)
export function CategoryBoard({ categoryId }) {
  const filters = useBoardFilters();
  const tags = useRequest(`/categories/${categoryId}/tags`);
  const { panels, members, moveCard, loading, error } = useBoard(
    categoryId,
    filters.query,
  );

  return (
    <div className="space-y-4">
      <BoardFilters filters={filters} members={members} tags={tags.data} />
      {panels.length > 0 ? (
        <PanelList panels={panels} onMove={moveCard} />
      ) : (
        <RequestMessage
          loading={loading}
          error={error}
          empty={
            filters.query
              ? 'Żadna karta nie pasuje do filtrów'
              : 'W tej kategorii nie ma jeszcze żadnego panelu'
          }
        />
      )}
    </div>
  );
}
