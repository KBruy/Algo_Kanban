import { useSearchParams } from 'react-router';

import { useRequest } from '@/shared/api/useRequest';

// Kategorie z backendu i wybrana z nich. Wybór jest w adresie (/?category=2),
// więc przetrwa odświeżenie i da się wysłać link; bez niego pierwsza z listy
export function useCategories() {
  const [params, setParams] = useSearchParams();
  const { data, loading, error } = useRequest('/categories');

  const categories = data ?? [];
  const active =
    categories.find(({ id }) => String(id) === params.get('category')) ??
    categories[0];

  function select(id) {
    setParams({ category: id });
  }

  return { categories, active, select, loading, error };
}
