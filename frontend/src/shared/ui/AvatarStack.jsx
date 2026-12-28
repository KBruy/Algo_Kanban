import { Avatar } from '@/shared/ui/Avatar';

// Pierwsza osoba z avatarem, reszta jako +N z listą nazwisk po najechaniu
export function AvatarStack({ people }) {
  const [first, ...rest] = people;
  const others = rest.map((p) => `${p.first_name} ${p.last_name}`).join(', ');

  return (
    <span className="flex items-center">
      <Avatar
        firstName={first.first_name}
        lastName={first.last_name}
        size="sm"
      />
      {rest.length > 0 && (
        <span
          title={others}
          className="ml-1 inline-flex size-7 items-center justify-center rounded-full bg-hover text-xs font-semibold text-muted"
        >
          +{rest.length}
        </span>
      )}
    </span>
  );
}
