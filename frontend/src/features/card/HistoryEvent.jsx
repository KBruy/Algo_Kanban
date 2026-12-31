import { describeEvent } from '@/features/card/describeEvent';
import { formatDateTime } from '@/shared/lib/dates';
import { Text } from '@/shared/ui/Text';

// Jedna zmiana karty w historii
export function HistoryEvent({ event }) {
  return (
    <div className="px-3">
      <Text size="small" tone="muted">
        <span className="font-medium text-foreground">{event.actor}</span> ·{' '}
        {describeEvent(event)} · {formatDateTime(event.created_at)}
      </Text>
    </div>
  );
}
