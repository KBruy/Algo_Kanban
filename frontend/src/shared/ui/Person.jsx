import { Avatar } from '@/shared/ui/Avatar';

// Mały avatar z imieniem i nazwiskiem obok
export function Person({ person }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar
        firstName={person.first_name}
        lastName={person.last_name}
        size="sm"
      />
      {person.first_name} {person.last_name}
    </span>
  );
}
