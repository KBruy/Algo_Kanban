import { CategoryBoard } from '@/features/board/CategoryBoard';
import { CategorySidebar } from '@/features/board/CategorySidebar';
import { useCategories } from '@/features/board/useCategories';
import { AppLayout } from '@/features/layout/AppLayout';
import { SessionNavbar } from '@/features/navbar/SessionNavbar';
import { Heading } from '@/shared/ui/Heading';
import { RequestMessage } from '@/shared/ui/RequestMessage';

// Ekran główny: kategorie po lewej, wybrana kategoria na środku
export function BoardPage() {
  const { categories, active, select, loading, error } = useCategories();

  return (
    <AppLayout
      navbar={<SessionNavbar />}
      sidebar={
        <CategorySidebar
          categories={categories}
          activeId={active?.id}
          onSelect={select}
        />
      }
    >
      {active ? (
        <div className="space-y-6">
          <Heading level={1}>{active.name}</Heading>
          <CategoryBoard key={active.id} categoryId={active.id} />
        </div>
      ) : (
        <RequestMessage
          loading={loading}
          error={error}
          empty="Nie ma jeszcze żadnej kategorii"
        />
      )}
    </AppLayout>
  );
}
