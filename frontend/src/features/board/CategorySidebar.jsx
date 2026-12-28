import { Button } from '@/shared/ui/Button';
import { Heading } from '@/shared/ui/Heading';
import { SideItem } from '@/shared/ui/SideItem';

// Lewy pasek kategorii; przycisk dodawania tylko, gdy podano onAdd (admin)
export function CategorySidebar({ categories, activeId, onSelect, onAdd }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-4 border-r border-border bg-surface p-4">
      <Heading level={2}>Kategorie</Heading>
      {/* lista przewija się sama, przycisk dodawania zostaje widoczny */}
      <nav className="-mx-1 flex min-h-0 flex-col gap-1 overflow-y-auto px-1">
        {categories.map((category) => (
          <SideItem
            key={category.id}
            active={category.id === activeId}
            onClick={() => onSelect(category.id)}
          >
            {category.name}
          </SideItem>
        ))}
      </nav>
      {onAdd && (
        <Button
          variant="outline"
          size="small"
          className="shrink-0"
          onClick={onAdd}
        >
          + Dodaj kategorię
        </Button>
      )}
    </aside>
  );
}
