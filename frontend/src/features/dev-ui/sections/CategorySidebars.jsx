import { useState } from 'react';

import { CategorySidebar } from '@/features/board/CategorySidebar';

export const title = 'Pasek kategorii';

const START = [
  { id: 1, name: 'Projekty' },
  { id: 2, name: 'Organizacja' },
  { id: 3, name: 'Promocja' },
];

export function Preview() {
  const [categories, setCategories] = useState(START);
  const [activeId, setActiveId] = useState(1);

  // na podglądzie dodanie dopisuje kategorię lokalnie
  function addCategory() {
    const id = categories.length + 1;
    setCategories([...categories, { id, name: `Nowa kategoria ${id}` }]);
  }

  // admin dostaje onAdd, członek nie, więc nie widzi przycisku
  return (
    <div className="flex flex-wrap gap-6">
      {[
        ['Admin', addCategory],
        ['Członek', undefined],
      ].map(([label, onAdd]) => (
        <div key={label} className="space-y-2">
          <p className="text-sm text-muted">{label}</p>
          <div className="flex h-96 overflow-hidden rounded-lg border border-border">
            <CategorySidebar
              categories={categories}
              activeId={activeId}
              onSelect={setActiveId}
              onAdd={onAdd}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
