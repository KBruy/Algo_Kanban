import { Navbar } from '@/features/navbar/Navbar';
import { AppTitle } from '@/shared/ui/AppTitle';
import { Logo } from '@/shared/ui/Logo';

export const title = 'Logo i nazwa';

export function Preview() {
  return (
    <div className="space-y-4">
      <Navbar>
        <div className="flex items-center gap-3">
          <Logo />
          <AppTitle />
        </div>
      </Navbar>
      <Logo className="size-24" />
    </div>
  );
}
