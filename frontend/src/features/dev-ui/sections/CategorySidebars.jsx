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

  // flex rozciąga pasek na całą wysokość, jak na stronie tablicy
  return (
    <div className="flex h-96 overflow-hidden rounded-lg border border-border">
      <CategorySidebar
        categories={categories}
        activeId={activeId}
        onSelect={setActiveId}
        onAdd={addCategory}
      />
    </div>
  );
}
