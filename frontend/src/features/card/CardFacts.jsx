import { CardDeadline } from '@/features/card/CardDeadline';
import { EFFORT_OPTIONS, PRIORITY_OPTIONS } from '@/features/card/cardOptions';
import { CardSelect } from '@/features/card/CardSelect';
import { formatDate } from '@/shared/lib/dates';
import { Badge } from '@/shared/ui/Badge';
import { Box } from '@/shared/ui/Box';
import { Fact } from '@/shared/ui/Fact';
import { Person } from '@/shared/ui/Person';

// Boczna kolumna okna karty; author to osoba z listy członków, nie samo author_id
export function CardFacts({ card, author, onUpdate }) {
  return (
    <Box layer="subtle">
      <div className="space-y-4">
        <CardSelect
          label="Priorytet"
          options={PRIORITY_OPTIONS}
          value={card.priority}
          onSave={(priority) => onUpdate({ priority })}
        />
        <CardSelect
          label="Effort"
          options={EFFORT_OPTIONS}
          value={card.effort}
          onSave={(effort) => onUpdate({ effort })}
        />
        <CardDeadline
          deadline={card.deadline}
          onSave={(deadline) => onUpdate({ deadline })}
        />
        <dl className="space-y-4">
          <Fact label="Przypisani">
            {card.assignees.length > 0 && (
              <span className="flex flex-col gap-2">
                {card.assignees.map((person) => (
                  <Person key={person.id} person={person} />
                ))}
              </span>
            )}
          </Fact>
          <Fact label="Tagi">
            {card.tags.length > 0 && (
              <span className="flex flex-wrap gap-1.5">
                {card.tags.map(({ id, name }) => (
                  <Badge key={id} tone="outline">
                    {name}
                  </Badge>
                ))}
              </span>
            )}
          </Fact>
          <Fact label="Osoba zgłaszająca">
            {author && <Person person={author} />}
          </Fact>
          <Fact label="Utworzono">{formatDate(card.created_at)}</Fact>
        </dl>
      </div>
    </Box>
  );
}
