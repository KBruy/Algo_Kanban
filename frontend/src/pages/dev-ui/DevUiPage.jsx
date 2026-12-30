import { DevCategorySidebar } from '@/features/dev-ui/DevCategorySidebar';
import { DevNavbar } from '@/features/dev-ui/DevNavbar';
import { SectionList } from '@/features/dev-ui/SectionList';
import { AppLayout } from '@/features/layout/AppLayout';
import { Heading } from '@/shared/ui/Heading';

// Katalog komponentów w takim samym układzie jak tablica
export function DevUiPage() {
  return (
    <AppLayout navbar={<DevNavbar />} sidebar={<DevCategorySidebar />}>
      <Heading level={1}>DevUI</Heading>
      <SectionList />
    </AppLayout>
  );
}
