import { Avatar } from '@/shared/ui/Avatar';
import { EmptyAvatar } from '@/shared/ui/EmptyAvatar';

// „PM:” z avatarem kierownika panelu albo pustym okręgiem, gdy go nie ma
export function PanelManager({ pm }) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted">
      PM:
      {pm ? (
        <Avatar
          firstName={pm.first_name}
          lastName={pm.last_name}
          src={pm.avatar_path && `/uploads/${pm.avatar_path}`}
          size="sm"
        />
      ) : (
        <EmptyAvatar label="Brak PM" />
      )}
    </span>
  );
}
