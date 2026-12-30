import { useSearchParams } from 'react-router';

// nazwy jak w backendzie, więc adres można mu przekazać bez tłumaczenia
const NAMES = ['q', 'assignee_ids', 'tag_ids', 'priorities'];

// Filtry tablicy są w adresie obok kategorii (/?category=1&q=testy&tag_ids=2).
// replace, żeby „wstecz” nie cofało po jednym filtrze
export function useBoardFilters() {
  const [params, setParams] = useSearchParams();

  function change(name, values) {
    setParams(
      (next) => {
        next.delete(name);
        values.forEach((value) => next.append(name, value));
        return next;
      },
      { replace: true },
    );
  }

  function clear() {
    setParams(
      (next) => {
        NAMES.forEach((name) => next.delete(name));
        return next;
      },
      { replace: true },
    );
  }

  const active = [...params].filter(([name]) => NAMES.includes(name));

  return {
    // pusty tekst, gdy nic nie jest ustawione
    query: new URLSearchParams(active).toString(),
    get: (name) => params.getAll(name),
    change,
    clear,
  };
}
