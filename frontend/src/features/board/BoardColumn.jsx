import { ColumnHeader } from '@/features/board/ColumnHeader';
import { TaskCard } from '@/features/board/TaskCard';
import { Box } from '@/shared/ui/Box';

// Kolumna w kształcie z backendu: { name, is_done, cards }.
// min-h zostawia miejsce na upuszczenie karty, nawet gdy kolumna jest pusta
export function BoardColumn({ column, archivedCount, onOpenArchive }) {
  return (
    <Box
      layer="subtle"
      size="small"
      className="flex w-72 shrink-0 flex-col gap-3"
    >
      <ColumnHeader
        name={column.name}
        count={column.cards.length}
        archivedCount={archivedCount}
        onOpenArchive={column.is_done ? onOpenArchive : undefined}
      />
      <div className="flex min-h-24 flex-col gap-2">
        {column.cards.map((card) => (
          <TaskCard key={card.id} card={card} />
        ))}
      </div>
    </Box>
  );
}
