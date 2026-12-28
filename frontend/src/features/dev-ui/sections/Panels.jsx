import { Box } from '@/shared/ui/Box';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { Text } from '@/shared/ui/Text';

export const title = 'Panele';

const COLUMNS = ['To do', 'In progress', 'In review', 'Rework', 'Done'];

export function Preview() {
  return (
    <div className="space-y-4">
      <Panel
        title="Projekt A"
        actions={
          <Button size="small" variant="outline">
            + Dodaj zadanie
          </Button>
        }
      >
        <div className="flex gap-4">
          {COLUMNS.map((column) => (
            <Box key={column} layer="subtle" className="w-72 shrink-0">
              <Text>{column}</Text>
            </Box>
          ))}
        </div>
      </Panel>
      <Panel title="Projekt B (na start zwinięty)" defaultOpen={false}>
        <Text>Treść panelu</Text>
      </Panel>
    </div>
  );
}
