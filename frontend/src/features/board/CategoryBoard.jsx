import { BoardPanel } from '@/features/board/BoardPanel';
import { PanelColumns } from '@/features/board/PanelColumns';
import { useBoard } from '@/features/board/useBoard';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Wszystkie otwarte panele kategorii, jeden pod drugim
export function CategoryBoard({ categoryId }) {
  const { panels, loading, error } = useBoard(categoryId);

  if (panels.length === 0) {
    return (
      <RequestMessage
        loading={loading}
        error={error}
        empty="W tej kategorii nie ma jeszcze żadnego panelu"
      />
    );
  }

  return (
    <div className="space-y-4">
      {panels.map((panel) => (
        <BoardPanel key={panel.id} panel={panel} pm={panel.pm}>
          <PanelColumns columns={panel.columns} />
        </BoardPanel>
      ))}
    </div>
  );
}
