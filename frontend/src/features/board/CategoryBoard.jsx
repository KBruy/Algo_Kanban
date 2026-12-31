import { BoardFilters } from '@/features/board/BoardFilters';
import { PanelList } from '@/features/board/PanelList';
import { useBoard } from '@/features/board/useBoard';
import { useBoardFilters } from '@/features/board/useBoardFilters';
import { CardWindow } from '@/features/card/CardWindow';
import { useOpenCard } from '@/features/card/useOpenCard';
import { useRequest } from '@/shared/api/useRequest';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Filtry i otwarte panele kategorii; przy zmianie kategorii montowane od nowa (key)
export function CategoryBoard({ categoryId }) {
  const filters = useBoardFilters();
  const tags = useRequest(`/categories/${categoryId}/tags`);
  const board = useBoard(categoryId, filters.query);
  const openCard = useOpenCard(categoryId);

  return (
    <div className="space-y-4">
      <BoardFilters
        filters={filters}
        members={board.members}
        tags={tags.data}
      />
      {board.shown.length > 0 ? (
        <PanelList
          panels={board.shown}
          onMove={board.moveCard}
          onOpenCard={openCard.open}
        />
      ) : (
        <RequestMessage
          loading={board.loading}
          error={board.error}
          empty={
            filters.query
              ? 'Żadna karta nie pasuje do filtrów'
              : 'W tej kategorii nie ma jeszcze żadnego panelu'
          }
        />
      )}
      {/* columns są dopiero razem z tablicą, a z niej okno bierze nazwy */}
      {openCard.cardId > 0 && board.columns && (
        <CardWindow
          key={openCard.cardId}
          cardId={openCard.cardId}
          board={board}
          tags={tags.data}
          onClose={openCard.close}
        />
      )}
    </div>
  );
}
