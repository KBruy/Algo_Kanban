import { useEffect, useId } from 'react';

// Zgłasza niezapisany tekst w drafts (ref ze zbiorem), żeby okno
// wiedziało, że przed zamknięciem trzeba zapytać
export function useDraftFlag(drafts, unsaved) {
  const id = useId();

  useEffect(() => {
    if (!unsaved) return;
    const flags = drafts.current;
    flags.add(id);
    return () => flags.delete(id);
  }, [drafts, id, unsaved]);
}
