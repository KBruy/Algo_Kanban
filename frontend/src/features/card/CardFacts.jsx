import { useSession } from '@/features/auth/useSession';
import { canRemoveCard } from '@/features/card/cardAccess';
import { CardAssignees } from '@/features/card/CardAssignees';
import { CardDeadline } from '@/features/card/CardDeadline';
import { EFFORT_OPTIONS, PRIORITY_OPTIONS } from '@/features/card/cardOptions';
import { CardPlaceFields } from '@/features/card/CardPlaceFields';
import { CardRemove } from '@/features/card/CardRemove';
import { CardSelect } from '@/features/card/CardSelect';
import { CardTags } from '@/features/card/CardTags';
import { formatDate } from '@/shared/lib/dates';
import { Box } from '@/shared/ui/Box';
import { Fact } from '@/shared/ui/Fact';
import { Person } from '@/shared/ui/Person';

// Boczna kolumna okna karty; actions to zapisy z useCard
export function CardFacts({ card, board, tags, actions }) {
  const { user } = useSession();
  const author = board.members.find(
    ({ user_id }) => user_id === card.author_id,
  );
  // bez kolumny karta jest z innej kategorii: panele, kolumny i tagi z tej
  // do niej nie pasują
  const column = board.columns.find(({ id }) => id === card.column_id);

  return (
    <Box layer="subtle">
      <div className="space-y-4">
        {column && (
          <CardPlaceFields card={card} board={board} actions={actions} />
        )}
        <CardSelect
          label="Priorytet"
          options={PRIORITY_OPTIONS}
          value={card.priority}
          onSave={(priority) => actions.update({ priority })}
        />
        <CardSelect
          label="Effort"
          options={EFFORT_OPTIONS}
          value={card.effort}
          onSave={(effort) => actions.update({ effort })}
        />
        <CardDeadline
          deadline={card.deadline}
          onSave={(deadline) => actions.update({ deadline })}
        />
        <CardAssignees
          assignees={card.assignees}
          members={board.members}
          inDone={column?.is_done}
          onToggle={actions.setAssignee}
        />
        <CardTags
          tags={card.tags}
          options={(column && tags) || card.tags}
          onToggle={actions.setTag}
        />
        <dl className="space-y-4">
          <Fact label="Osoba zgłaszająca">
            {author && <Person person={author} />}
          </Fact>
          <Fact label="Utworzono">{formatDate(card.created_at)}</Fact>
        </dl>
        {canRemoveCard(card, user) && (
          <CardRemove
            done={card.is_archived || Boolean(column?.is_done)}
            onRemove={actions.remove}
          />
        )}
      </div>
    </Box>
  );
}
