import { useEffect } from 'react';

// Ctrl+V z obrazkiem w schowku, w dowolnym miejscu strony.
// onPaste dostaje tablicę plików
export function usePasteImages(onPaste) {
  useEffect(() => {
    function handlePaste(event) {
      const { files, types } = event.clipboardData;
      const images = [...files].filter(({ type }) => type.startsWith('image/'));
      if (images.length === 0) return;
      // np. z Worda idzie tekst i jego obrazek; w polu ma się wkleić tekst
      const inField = event.target.closest('input, textarea');
      if (inField && types.includes('text/plain')) return;
      event.preventDefault();
      onPaste(images);
    }
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onPaste]);
}
