import { useState } from 'react';

// Zapis od razu po wyborze: do odpowiedzi backendu widać nową wartość,
// a po błędzie wraca poprzednia. W trakcie zapisu kolejny wybór jest pomijany
export function useSave(value, onSave) {
  const [pending, setPending] = useState(null);
  const [error, setError] = useState('');

  async function save(next) {
    if (pending) return;
    setError('');
    if (next === value) return;
    setPending({ value: next });
    try {
      await onSave(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(null);
    }
  }

  return { value: pending ? pending.value : value, error, setError, save };
}
