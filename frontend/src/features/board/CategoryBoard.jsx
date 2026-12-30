import { BoardFilters } from '@/features/board/BoardFilters';
import { PanelList } from '@/features/board/PanelList';
import { useBoard } from '@/features/board/useBoard';
import { useBoardFilters } from '@/features/board/useBoardFilters';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Filtry i otwarte panele kategorii; przy zmianie kategorii montowane od nowa (key)
export function CategoryBoard({ categoryId }) {
  const filters = useBoardFilters();
  const { panels, loading, error } = useBoard(categoryId, filters);

  return (
    <div className="space-y-4">
      <BoardFilters filters={filters} />
      {panels.length > 0 ? (
        <PanelList panels={panels} />
      ) : (
        <RequestMessage
          loading={loading}
          error={error}
          empty={
            filters.q
              ? 'Żadna karta nie pasuje do filtrów'
              : 'W tej kategorii nie ma jeszcze żadnego panelu'
          }
        />
      )}
    </div>
  );
}
