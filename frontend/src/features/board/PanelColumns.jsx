import { BoardColumn } from '@/features/board/BoardColumn';

// Kolumny panelu obok siebie; przewijaniem w poziomie zajmuje się Panel
export function PanelColumns({ columns }) {
  return (
    <div className="flex gap-4">
      {columns.map((column) => (
        <BoardColumn key={column.id} column={column} />
      ))}
    </div>
  );
}
