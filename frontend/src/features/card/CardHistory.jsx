import { useState } from 'react';

import { CommentForm } from '@/features/card/CommentForm';
import { HistoryList } from '@/features/card/HistoryList';
import { Box } from '@/shared/ui/Box';
import { Button } from '@/shared/ui/Button';
import { Heading } from '@/shared/ui/Heading';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Tyle najnowszych wpisów widać przed rozwinięciem
const SHORT = 2;

// Komentarze i zmiany na jednej osi czasu, od najnowszych.
// history to wynik useHistory, drafts zbiera niezapisane teksty (useDraftFlag)
export function CardHistory({ history, members, drafts }) {
  const { entries, error } = history;
  const [expanded, setExpanded] = useState(false);
  const hidden = entries ? entries.length - SHORT : 0;

  return (
    <Box>
      <section className="space-y-4">
        <Heading level={3}>Komentarze i historia</Heading>
        <CommentForm drafts={drafts} onAdd={history.addComment} />
        {entries ? (
          <HistoryList
            history={history}
            limit={expanded ? entries.length : SHORT}
            members={members}
            drafts={drafts}
          />
        ) : (
          <RequestMessage loading={!error} error={error} />
        )}
        {hidden > 0 && (
          <Button
            variant="outline"
            size="small"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Zwiń' : `Pokaż starsze (${hidden})`}
          </Button>
        )}
      </section>
    </Box>
  );
}
