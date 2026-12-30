import { DevCategorySidebar } from '@/features/dev-ui/DevCategorySidebar';
import { DevNavbar } from '@/features/dev-ui/DevNavbar';
import { AppFooter } from '@/features/footer/AppFooter';
import { SectionList } from '@/features/dev-ui/SectionList';
import { Heading } from '@/shared/ui/Heading';

// Układ jak na tablicy: navbar przyklejony u góry, pasek kategorii na całą wysokość
export function DevUiPage() {
  return (
    <>
      <div className="sticky top-0 z-20">
        <DevNavbar />
      </div>
      <div className="flex">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] self-start">
          <DevCategorySidebar />
        </div>
        <div className="min-w-0 flex-1">
          <main className="p-8">
            <Heading level={1}>DevUI</Heading>
            <SectionList />
          </main>
          <AppFooter />
        </div>
      </div>
    </>
  );
}
