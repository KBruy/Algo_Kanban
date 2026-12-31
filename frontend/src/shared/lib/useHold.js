import { useEffect, useRef, useState } from 'react';

// Przytrzymanie przycisku myszą, palcem albo spacją/Enterem. Po czasie duration
// full zmienia się na true i dopiero puszczenie przycisku wywołuje onConfirm.
// Zjechanie z przycisku albo utrata fokusu anuluje
export function useHold(onConfirm, duration) {
  const timer = useRef(null);
  const [holding, setHolding] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  function start(event) {
    event.currentTarget.focus(); // Safari nie robi tego sam
    clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(() => setFull(true), duration);
  }

  function cancel() {
    clearTimeout(timer.current);
    setHolding(false);
    setFull(false);
  }

  function release() {
    cancel();
    if (full) onConfirm();
  }

  const isPress = ({ key }) => key === ' ' || key === 'Enter';

  return {
    holding,
    full,
    holdProps: {
      onPointerDown: (event) => event.button === 0 && start(event),
      onPointerUp: release,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      onBlur: cancel,
      onKeyDown: (event) => isPress(event) && !event.repeat && start(event),
      onKeyUp: (event) => isPress(event) && release(),
      // długie dotknięcie otwierałoby menu przeglądarki
      onContextMenu: (event) => event.preventDefault(),
    },
  };
}
