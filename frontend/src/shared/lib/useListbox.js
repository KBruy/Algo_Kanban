import { useId, useState } from 'react';

// Otwieranie listy i wybór strzałkami, wspólne dla Select i MultiSelect.
// start to pozycja podświetlona po otwarciu, closeOnChoose zamyka po wyborze
export function useListbox({ count, start, onChoose, closeOnChoose }) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  function openList() {
    setActive(Math.max(start, 0));
    setOpen(true);
  }

  function choose(index) {
    if (index < count) onChoose(index);
    if (closeOnChoose) setOpen(false);
  }

  function handleClick(event) {
    event.currentTarget.focus(); // Safari nie robi tego sam
    if (!open) openList();
    // detail 0 to Enter albo spacja, a nie mysz
    else if (event.detail === 0) choose(active);
    else setOpen(false);
  }

  function handleKeyDown(event) {
    const last = count - 1;
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };

    if (event.key === 'Escape') setOpen(false);
    if (!(event.key in moves)) return;
    event.preventDefault();
    if (open) setActive(moves[event.key]);
    else openList();
  }

  const optionId = (index) => `${listId}-${index}`;

  return {
    open,
    listId,
    // dla przycisku otwierającego listę
    triggerProps: {
      type: 'button',
      role: 'combobox',
      'aria-expanded': open,
      'aria-haspopup': 'listbox',
      'aria-controls': listId,
      'aria-activedescendant': open ? optionId(active) : undefined,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onBlur: () => setOpen(false),
    },
    // dla opcji o danym numerze
    optionProps: (index) => ({
      id: optionId(index),
      active: index === active,
      onMouseEnter: () => setActive(index),
      onClick: () => choose(index),
    }),
  };
}
