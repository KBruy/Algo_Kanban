import { Avatar } from '@/shared/ui/Avatar';
import { EmptyAvatar } from '@/shared/ui/EmptyAvatar';

const MAX_SHOWN = 2;

// Do dwóch avatarów, reszta jako +N z nazwiskami po najechaniu
export function AvatarStack({ people }) {
  if (people.length === 0) return <EmptyAvatar label="Nieprzypisano" />;

  const shown = people.slice(0, MAX_SHOWN);
  const rest = people.slice(MAX_SHOWN);
  const others = rest.map((p) => `${p.first_name} ${p.last_name}`).join(', ');

  return (
    <span className="flex items-center gap-1">
      {shown.map((p) => (
        <Avatar
          key={p.id}
          firstName={p.first_name}
          lastName={p.last_name}
          size="sm"
        />
      ))}
      {rest.length > 0 && (
        <span
          title={others}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-semibold text-muted"
        >
          +{rest.length}
        </span>
      )}
    </span>
  );
}
