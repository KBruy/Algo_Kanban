import { formatDays, formatShortDate } from '@/shared/lib/dates';
import { AvatarStack } from '@/shared/ui/AvatarStack';
import { Badge } from '@/shared/ui/Badge';
import { Box } from '@/shared/ui/Box';
import { Heading } from '@/shared/ui/Heading';

// card w takiej postaci, w jakiej zwraca ją backend tablicy
export function TaskCard({ card }) {
  return (
    <Box size="small" layer="raised" className="space-y-2">
      <Heading level={3}>{card.title}</Heading>
      <div className="flex gap-1.5">
        <Badge tone={card.priority === 'P0' ? 'danger' : 'neutral'}>
          {card.priority}
        </Badge>
        <Badge>#{card.id}</Badge>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        {card.assignees.length > 0 ? (
          <AvatarStack people={card.assignees} />
        ) : (
          <span>Nieprzypisano</span>
        )}
        <span>{formatDays(card.days_in_status)}</span>
        {card.deadline && (
          <span className="ml-auto">D: {formatShortDate(card.deadline)}</span>
        )}
      </div>
    </Box>
  );
}
