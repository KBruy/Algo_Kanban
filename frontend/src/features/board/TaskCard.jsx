import { CalendarIcon } from '@/shared/icons/CalendarIcon';
import { HourglassIcon } from '@/shared/icons/HourglassIcon';
import { formatDays, formatShortDate } from '@/shared/lib/dates';
import { AvatarStack } from '@/shared/ui/AvatarStack';
import { Badge } from '@/shared/ui/Badge';
import { Box } from '@/shared/ui/Box';

// card w takiej postaci, w jakiej zwraca ją backend tablicy.
// Plakietki na górze, tytuł najwyżej w dwóch liniach, dół zawsze w tym samym układzie
export function TaskCard({ card }) {
  return (
    <Box size="small" layer="raised" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Badge tone="outline">#{card.id}</Badge>
        <Badge tone={card.priority === 'P0' ? 'danger' : 'neutral'}>
          {card.priority}
        </Badge>
      </div>
      <h3 title={card.title} className="line-clamp-2 font-semibold break-words">
        {card.title}
      </h3>
      {/* stałe kolumny: osoby, dni w statusie, deadline */}
      <div className="grid grid-cols-[6.25rem_1fr_auto] items-center gap-2 text-xs text-muted">
        <AvatarStack people={card.assignees} />
        <span className="flex items-center gap-1" title="Dni w tym statusie">
          <HourglassIcon className="size-3.5" />
          {formatDays(card.days_in_status)}
        </span>
        <span className="flex items-center gap-1" title="Deadline">
          <CalendarIcon className="size-3.5" />
          {card.deadline ? formatShortDate(card.deadline) : '–'}
        </span>
      </div>
    </Box>
  );
}
