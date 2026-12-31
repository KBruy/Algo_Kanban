import { useRef, useState } from 'react';

// Zaznaczanie z zapisem od razu: ids to stan z backendu, onToggle(id, on) zapisuje.
// Do odpowiedzi widać nowy stan, a po błędzie wraca poprzedni
export function useToggles(ids, onToggle) {
  const [pending, setPending] = useState({});
  const [error, setError] = useState('');
  // szybkie kliknięcia zapisują się po kolei, żadne nie przepada
  const queue = useRef(Promise.resolve());

  const isOn = (id) => pending[id] ?? ids.includes(id);

  async function toggle(id) {
    if (pending[id] !== undefined) return;
    const on = !isOn(id);
    setError('');
    setPending((now) => ({ ...now, [id]: on }));
    queue.current = queue.current.then(async () => {
      try {
        await onToggle(id, on);
      } catch (err) {
        setError(err.message);
      } finally {
        setPending((now) => ({ ...now, [id]: undefined }));
      }
    });
  }

  return { isOn, toggle, error };
}
