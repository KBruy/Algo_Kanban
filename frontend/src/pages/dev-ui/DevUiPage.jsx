import { SectionList } from '@/features/dev-ui/SectionList';
import { AppNavbar } from '@/features/navbar/AppNavbar';
import { Heading } from '@/shared/ui/Heading';

const SAMPLE_USER = {
  first_name: 'Krystian',
  last_name: 'Bury',
  role: 'admin',
};

export function DevUiPage() {
  return (
    <>
      <AppNavbar user={SAMPLE_USER} />
      <main className="min-h-screen p-8">
        <Heading level={1}>DevUI</Heading>
        <SectionList />
      </main>
    </>
  );
}
