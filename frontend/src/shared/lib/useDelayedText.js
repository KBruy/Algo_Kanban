import { useEffect, useState } from 'react';

// po tylu ms bez pisania tekst idzie dalej
const TYPING_DELAY = 300;

// Tekst pola zmienia się od razu, a onChange dostaje go dopiero po chwili ciszy,
// żeby nie pytać backendu po każdej literze. Zmiana value z zewnątrz
// (np. wyczyszczenie filtrów) nadpisuje to, co jest w polu
export function useDelayedText(value, onChange) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [seen, setSeen] = useState(value);

  if (value !== seen) {
    setSeen(value);
    if (value !== sent) {
      setText(value);
      setSent(value);
    }
  }

  useEffect(() => {
    const next = text.trim();
    if (next === sent) return undefined;
    const timer = setTimeout(() => {
      setSent(next);
      onChange(next);
    }, TYPING_DELAY);
    return () => clearTimeout(timer);
  }, [text, sent, onChange]);

  return [text, setText];
}
