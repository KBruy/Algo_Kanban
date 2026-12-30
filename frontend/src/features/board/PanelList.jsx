import { BoardPanel } from '@/features/board/BoardPanel';
import { PanelColumns } from '@/features/board/PanelColumns';

// Panele jeden pod drugim; kartę można przeciągać w obrębie jej panelu
export function PanelList({ panels, onMove }) {
  return (
    <div className="space-y-4">
      {panels.map((panel) => (
        <BoardPanel key={panel.id} panel={panel} pm={panel.pm}>
          <PanelColumns columns={panel.columns} onMove={onMove} />
        </BoardPanel>
      ))}
    </div>
  );
}
