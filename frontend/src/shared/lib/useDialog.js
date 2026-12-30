import { useEffect, useRef } from 'react';

// Otwiera okno od razu po wstawieniu na stronę. Każde zamknięcie (Escape, tło,
// przycisk) idzie przez close(), a onClose przychodzi dopiero po animacji
export function useDialog(onClose) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const close = () => ref.current.close();

  async function handleClose({ currentTarget }) {
    const animations = currentTarget.getAnimations();
    await Promise.allSettled(animations.map(({ finished }) => finished));
    onClose();
  }

  // wciśnięcie, a nie kliknięcie: zaznaczanie tekstu zakończone
  // poza oknem nie może go zamknąć
  function handleMouseDown(event) {
    if (event.target === event.currentTarget && event.button === 0) close();
  }

  return {
    close,
    dialogProps: { ref, onClose: handleClose, onMouseDown: handleMouseDown },
  };
}
