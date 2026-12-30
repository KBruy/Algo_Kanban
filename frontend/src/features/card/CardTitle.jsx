import { Badge } from '@/shared/ui/Badge';

// Numer i tytuł w nagłówku okna; pierwsza linia tytułu równo z numerem
export function CardTitle({ card }) {
  return (
    <span className="flex items-start gap-3">
      <span className="flex h-7 items-center">
        <Badge tone="outline">#{card.id}</Badge>
      </span>
      <span className="min-w-0">{card.title}</span>
    </span>
  );
}
