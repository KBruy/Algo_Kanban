import { AppFooter } from '@/features/footer/AppFooter';

// Układ stron: navbar przyklejony u góry, lewy pasek na całą wysokość,
// a stopka na dole okna także przy krótkiej treści
export function AppLayout({ navbar, sidebar, children }) {
  return (
    <>
      <div className="sticky top-0 z-20">{navbar}</div>
      <div className="flex">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] self-start">
          {sidebar}
        </div>
        <div className="flex min-h-[calc(100svh-4rem)] min-w-0 flex-1 flex-col">
          <main className="flex-1 p-8">{children}</main>
          <AppFooter />
        </div>
      </div>
    </>
  );
}
