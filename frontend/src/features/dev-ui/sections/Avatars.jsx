import { Navbar } from '@/features/navbar/Navbar';
import photo from '@/shared/assets/algo-logo.png';
import { Avatar } from '@/shared/ui/Avatar';

export const title = 'Avatary';

export function Preview() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Avatar firstName="Anna" lastName="Kowalska" size="sm" />
        <Avatar firstName="Monika" lastName="Świgost" />
        <Avatar firstName="Krystian" lastName="Bury" size="lg" />
        <Avatar firstName="Jan" lastName="Nowak" src={photo} size="lg" />
      </div>
      <Navbar>
        <div className="ml-auto">
          <Avatar firstName="Krystian" lastName="Bury" />
        </div>
      </Navbar>
    </div>
  );
}
