import { LogoutButton } from '@/features/navbar/LogoutButton';
import { Navbar } from '@/features/navbar/Navbar';
import { Avatar } from '@/shared/ui/Avatar';

export const title = 'Wyloguj';

export function Preview() {
  return (
    <Navbar>
      <div className="ml-auto flex items-center gap-4">
        <Avatar firstName="Krystian" lastName="Bury" />
        <LogoutButton />
      </div>
    </Navbar>
  );
}
