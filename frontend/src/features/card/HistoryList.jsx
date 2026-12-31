import { useState } from 'react';

import { useSession } from '@/features/auth/useSession';
import { HistoryComment } from '@/features/card/HistoryComment';
import { HistoryEvent } from '@/features/card/HistoryEvent';

// Pierwsze limit wpisów. Edytowane komentarze (editing) widać zawsze, żeby
// zwinięcie listy albo nowszy wpis nie skasowały pisanego tekstu
export function HistoryList({ history, limit, members, drafts }) {
  const { user } = useSession();
  const [editing, setEditing] = useState([]);
  const shown = history.entries.filter(
    ({ kind, id }, index) =>
      index < limit || (kind === 'comment' && editing.includes(id)),
  );

  return (
    <ul className="space-y-3">
      {shown.map((entry) => (
        <li key={`${entry.kind}-${entry.id}`}>
          {entry.kind === 'comment' ? (
            <HistoryComment
              comment={entry}
              author={members.find(({ user_id }) => user_id === entry.actor_id)}
              own={entry.actor_id === user.id}
              drafts={drafts}
              setEditing={setEditing}
              onEdit={(content) => history.editComment(entry.id, content)}
              onRemove={() => history.removeComment(entry.id)}
            />
          ) : (
            <HistoryEvent event={entry} />
          )}
        </li>
      ))}
    </ul>
  );
}
