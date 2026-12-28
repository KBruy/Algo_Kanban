import { useState } from 'react';

import { CategorySidebar } from '@/features/board/CategorySidebar';

const START = [
  { id: 1, name: 'Projekty' },
  { id: 2, name: 'Organizacja' },
  { id: 3, name: 'Promocja' },
];

// Pasek kategorii na przykładowych danych, dopóki tablica nie czyta ich z backendu
export function DevCategorySidebar() {
  const [categories, setCategories] = useState(START);
  const [activeId, setActiveId] = useState(1);

  function addCategory() {
    const id = categories.length + 1;
    setCategories([...categories, { id, name: `Nowa kategoria ${id}` }]);
  }

  return (
    <CategorySidebar
      categories={categories}
      activeId={activeId}
      onSelect={setActiveId}
      onAdd={addCategory}
    />
  );
}
