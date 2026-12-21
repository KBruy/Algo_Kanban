import { SectionList } from '@/features/dev-ui/SectionList';
import { Heading } from '@/shared/ui/Heading';

export function DevUiPage() {
  return (
    <main className="min-h-screen p-8">
      <Heading level={1}>DevUI</Heading>
      <SectionList />
    </main>
  );
}
