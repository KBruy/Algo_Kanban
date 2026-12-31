import { useState } from 'react';

import { confirmDiscard } from '@/shared/lib/confirmDiscard';

// Edycja tekstu w miejscu: ołówek otwiera pole, onSave zapisuje w backendzie.
// draft to wpisywany tekst, a null oznacza, że pole jest zamknięte
export function useEdit(value, onSave) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [returning, setReturning] = useState(false);

  const start = value ?? '';
  const editing = draft !== null;
  const changed = editing && draft !== start;

  function close() {
    setDraft(null);
    setError('');
    setReturning(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    if (!changed) return close();
    setError('');
    setSaving(true);
    try {
      await onSave(draft.trim());
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Escape zamyka samo pole, a nie całe okno
  function handleKeyDown(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    if (!saving && (!changed || confirmDiscard())) close();
  }

  return {
    editing,
    changed,
    saving,
    error,
    cancel: close,
    // po zamknięciu pola fokus wraca na ołówek
    openProps: { autoFocus: returning, onClick: () => setDraft(start) },
    formProps: { onSubmit: handleSubmit, onKeyDown: handleKeyDown },
    fieldProps: {
      autoFocus: true,
      readOnly: saving,
      value: draft ?? '',
      onChange: (event) => setDraft(event.target.value),
    },
  };
}
