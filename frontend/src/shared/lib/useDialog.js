import { useEffect, useRef } from 'react';

// Otwiera okno od razu po wstawieniu na stronę. Każde zamknięcie (Escape, tło,
// przycisk) najpierw pyta canClose, a onClose przychodzi dopiero po animacji
export function useDialog(onClose, canClose = () => true) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  // Escape zamyka okno sama przeglądarka, tu można ją tylko zatrzymać.
  // Słucha cała strona, żeby działało niezależnie od tego, gdzie jest fokus
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // nad tym oknem jest następne i to ono się zamyka
      if (ref.current.querySelector('dialog[open]')) return;
      if (!canClose()) event.preventDefault();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canClose]);

  function close() {
    if (canClose()) ref.current.close();
  }

  async function handleClose({ target, currentTarget }) {
    if (target !== currentTarget) return; // React podaje też zamknięcie okna w środku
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
