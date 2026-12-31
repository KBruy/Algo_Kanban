import { useSearchParams } from 'react-router';

// Otwarta karta jest w adresie razem z kategorią (/?category=1&card=3), więc
// link do zadania można wysłać. replace, jak w filtrach tablicy
export function useOpenCard(categoryId) {
  const [params, setParams] = useSearchParams();

  function open(cardId) {
    setParams(
      (next) => {
        next.set('category', categoryId);
        next.set('card', cardId);
        return next;
      },
      { replace: true },
    );
  }

  function close() {
    setParams(
      (next) => {
        next.delete('card');
        return next;
      },
      { replace: true },
    );
  }

  // 0, gdy żadna nie jest otwarta albo w adresie nie ma liczby
  return { cardId: Number(params.get('card')) || 0, open, close };
}
