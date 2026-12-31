import { useId, useState } from 'react';

// Otwieranie listy i wybór strzałkami, wspólne dla Select i MultiSelect.
// start to pozycja podświetlona po otwarciu, closeOnChoose zamyka po wyborze,
// startOpen pokazuje listę od razu, typing jest dla pola do pisania: spacja, Home i End działają tam jak w tekście
export function useListbox({
  count,
  start,
  onChoose,
  onClose,
  closeOnChoose,
  typing,
  startOpen = false,
}) {
  const listId = useId();
  const [open, setOpen] = useState(startOpen);
  const [active, setActive] = useState(startOpen ? Math.max(start, 0) : 0);

  function openList(index = Math.max(start, 0)) {
    setActive(index);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    onClose?.();
  }

  function choose(index) {
    if (index < count) onChoose(index);
    if (closeOnChoose) close();
  }

  function handleClick(event) {
    event.currentTarget.focus(); // Safari nie robi tego sam
    if (!open) openList();
    else if (typing) return;
    // detail 0 to Enter albo spacja, a nie mysz
    else if (event.detail === 0) choose(active);
    else close();
  }

  function handleKeyDown(event) {
    const last = Math.max(count - 1, 0);
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      ...(!typing && { Home: 0, End: last }),
    };

    if (event.key === 'Escape' && open) {
      event.preventDefault(); // zamyka samą listę, a nie całe okno
      close();
    }
    // przycisk sam zamienia Enter na kliknięcie, pole tekstowe nie
    if (typing && open && event.key === 'Enter') choose(active);
    if (!(event.key in moves)) return;
    event.preventDefault();
    if (open) setActive(moves[event.key]);
    else openList();
  }

  const optionId = (index) => `${listId}-${index}`;

  return {
    open,
    openList,
    listId,
    // dla przycisku albo pola otwierającego listę
    triggerProps: {
      type: typing ? 'text' : 'button',
      role: 'combobox',
      'aria-expanded': open,
      'aria-haspopup': 'listbox',
      'aria-controls': listId,
      'aria-activedescendant': open && count > 0 ? optionId(active) : undefined,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onBlur: close,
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
