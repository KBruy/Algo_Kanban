import { PanelManager } from '@/features/board/PanelManager';
import { RepoLink } from '@/features/board/RepoLink';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';

// Panel projektu na tablicy; pm to osoba (z listy członków), nie samo pm_id
export function BoardPanel({ panel, pm, onAddTask, children }) {
  return (
    <Panel
      title={panel.name}
      extra={panel.repo_url && <RepoLink url={panel.repo_url} />}
      actions={
        <>
          <PanelManager pm={pm} />
          {onAddTask && (
            <Button size="small" variant="outline" onClick={onAddTask}>
              + Dodaj zadanie
            </Button>
          )}
        </>
      }
    >
      {children}
    </Panel>
  );
}
