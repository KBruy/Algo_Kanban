import { useState } from 'react';

import { matchesText } from '@/shared/lib/matchesText';
import { useListbox } from '@/shared/lib/useListbox';

// Wybór kilku opcji z listy, która zostaje otwarta; wspólne dla MultiSelect i AddMenu.
// Reszta ustawień (typing, startOpen, onClose) idzie do useListbox
export function useMultiSelect({
  options,
  values,
  onChange,
  onClose,
  ...settings
}) {
  const [text, setText] = useState('');
  const isSelected = (option) => values.includes(option.value);
  const shown = options.filter((option) => matchesText(option.label, text));
  const { openList, ...listbox } = useListbox({
    count: shown.length,
    start: shown.findIndex(isSelected),
    onChoose: toggle,
    onClose: () => {
      setText('');
      onClose?.();
    },
    ...settings,
  });

  function toggle(index) {
    const chosen = shown[index];
    const next = options.filter(
      (option) => isSelected(option) !== (option === chosen),
    );
    onChange(next.map((option) => option.value));
    if (!text) return;
    // po wyborze znów cała lista, żeby od razu szukać następnej opcji
    setText('');
    openList(options.indexOf(chosen));
  }

  // po każdej literze podświetla pierwszą pasującą opcję
  function handleType(event) {
    setText(event.target.value);
    openList(0);
  }

  return {
    ...listbox,
    shown,
    isSelected,
    typeProps: { value: text, onChange: handleType },
  };
}
