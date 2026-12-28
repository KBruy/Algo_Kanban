import { useState } from 'react';

import { SideArrow } from '@/shared/animations/SideArrow';
import { SlideWidth } from '@/shared/animations/SlideWidth';
import { Button } from '@/shared/ui/Button';
import { Heading } from '@/shared/ui/Heading';
import { IconButton } from '@/shared/ui/IconButton';
import { SideItem } from '@/shared/ui/SideItem';

// Lewy pasek kategorii; przycisk dodawania tylko, gdy podano onAdd (admin).
// Schowany zostawia wąski pas z przyciskiem rozwijania
export function CategorySidebar({ categories, activeId, onSelect, onAdd }) {
  const [open, setOpen] = useState(true);

  return (
    <aside className="flex border-r border-border bg-surface">
      <SlideWidth open={open} openWidth="w-60" closedWidth="w-14">
        <IconButton
          label={open ? 'Schowaj kategorie' : 'Pokaż kategorie'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="absolute top-3.5 right-3 z-10"
        >
          <SideArrow open={open} />
        </IconButton>
        {/* stała szerokość, żeby treść nie skakała podczas animacji */}
        <div
          className={`flex h-full w-60 flex-col gap-4 p-4 transition-opacity duration-300 ${open ? '' : 'invisible opacity-0'}`}
        >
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
        </div>
      </SlideWidth>
    </aside>
  );
}
