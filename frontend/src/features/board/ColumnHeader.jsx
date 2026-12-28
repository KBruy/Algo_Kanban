import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';

// Nazwa kolumny i liczba kart; kolumna Done zamiast liczby ma wejście do archiwum
export function ColumnHeader({ name, count, archivedCount, onOpenArchive }) {
  return (
    <div className="flex h-7 items-center justify-between gap-2">
      <h3 className="truncate text-sm font-semibold">{name}</h3>
      {onOpenArchive ? (
        <Button size="small" variant="outline" onClick={onOpenArchive}>
          Archiwum ({archivedCount})
        </Button>
      ) : (
        <Badge>{count}</Badge>
      )}
    </div>
  );
}
