import { useSearchParams } from 'react-router';

// Filtry tablicy są w adresie obok kategorii (/?category=1&q=testy).
// replace, żeby „wstecz” nie cofało po jednym słowie
export function useBoardFilters() {
  const [params, setParams] = useSearchParams();

  function search(q) {
    setParams(
      (next) => {
        if (q) next.set('q', q);
        else next.delete('q');
        return next;
      },
      { replace: true },
    );
  }

  return { q: params.get('q') ?? '', search };
}
