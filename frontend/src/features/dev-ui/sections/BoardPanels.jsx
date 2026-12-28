import { BoardColumn } from '@/features/board/BoardColumn';
import { BoardPanel } from '@/features/board/BoardPanel';
import { Text } from '@/shared/ui/Text';

export const title = 'Panel projektu';

const KB = { id: 1, first_name: 'Krystian', last_name: 'Bury' };
const MS = { id: 2, first_name: 'Monika', last_name: 'Świgost' };
const AK = { id: 3, first_name: 'Anna', last_name: 'Kowalska' };
const MW = { id: 4, first_name: 'Marek', last_name: 'Wiśniewski' };

const PANELS = [
  {
    id: 1,
    name: 'Projekt A',
    repo_url: 'https://github.com/KN-Algo/projekt-a',
  },
  { id: 2, name: 'Promocja jesień', repo_url: null },
];

// kolumny i karty jak na makiecie ekranu głównego
const COLUMNS = [
  {
    id: 1,
    name: 'To do',
    cards: [
      {
        id: 10,
        title: 'Testy API',
        priority: 'P2',
        days_in_status: 4,
        assignees: [],
      },
      {
        id: 11,
        title: 'Dokumentacja README',
        priority: 'NTH',
        days_in_status: 6,
        deadline: '2026-10-30',
        assignees: [AK],
      },
    ],
  },
  {
    id: 2,
    name: 'In progress',
    cards: [
      {
        id: 9,
        title: 'Silnik obliczeniowy',
        priority: 'P0',
        days_in_status: 2,
        deadline: '2026-10-22',
        assignees: [KB, MS],
      },
    ],
  },
  { id: 3, name: 'In review', cards: [] },
  {
    id: 4,
    name: 'Done',
    is_done: true,
    cards: [
      {
        id: 8,
        title: 'Konfiguracja Dockera',
        priority: 'P0',
        days_in_status: 2,
        deadline: '2026-10-22',
        assignees: [MW],
      },
    ],
  },
];

export function Preview() {
  return (
    <div className="space-y-4">
      <BoardPanel panel={PANELS[0]} pm={KB} onAddTask={() => {}}>
        <div className="flex gap-4">
          {COLUMNS.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              archivedCount={12}
              onOpenArchive={() => {}}
            />
          ))}
        </div>
      </BoardPanel>
      <BoardPanel panel={PANELS[1]} pm={null}>
        <Text>Panel bez repozytorium i bez PM</Text>
      </BoardPanel>
    </div>
  );
}
