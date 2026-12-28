import { BoardPanel } from '@/features/board/BoardPanel';
import { Box } from '@/shared/ui/Box';
import { Text } from '@/shared/ui/Text';

export const title = 'Panel projektu';

const COLUMNS = ['To do', 'In progress', 'In review', 'Rework', 'Done'];
const KB = { id: 1, first_name: 'Krystian', last_name: 'Bury' };

const PANELS = [
  {
    id: 1,
    name: 'Projekt A',
    repo_url: 'https://github.com/KN-Algo/projekt-a',
  },
  { id: 2, name: 'Promocja jesień', repo_url: null },
];

export function Preview() {
  return (
    <div className="space-y-4">
      <BoardPanel panel={PANELS[0]} pm={KB} onAddTask={() => {}}>
        <div className="flex gap-4">
          {COLUMNS.map((column) => (
            <Box key={column} layer="subtle" className="w-72 shrink-0">
              <Text>{column}</Text>
            </Box>
          ))}
        </div>
      </BoardPanel>
      <BoardPanel panel={PANELS[1]} pm={null}>
        <Text>Panel bez repozytorium i bez PM</Text>
      </BoardPanel>
    </div>
  );
}
