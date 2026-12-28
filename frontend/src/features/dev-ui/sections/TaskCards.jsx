import { TaskCard } from '@/features/board/TaskCard';
import { Box } from '@/shared/ui/Box';

export const title = 'Karty zadań';

const KB = { id: 1, first_name: 'Krystian', last_name: 'Bury' };
const MS = { id: 2, first_name: 'Monika', last_name: 'Świgost' };
const AK = { id: 3, first_name: 'Anna', last_name: 'Kowalska' };

const CARDS = [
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
  {
    id: 9,
    title: 'Silnik obliczeniowy z bardzo długim tytułem zadania',
    priority: 'P0',
    days_in_status: 1,
    assignees: [KB, MS, AK],
  },
];

export function Preview() {
  return (
    <Box layer="subtle" size="small" className="w-72 space-y-2">
      {CARDS.map((card) => (
        <TaskCard key={card.id} card={card} />
      ))}
    </Box>
  );
}
