// Pytanie przeglądarki, gdy zamknięcie skasowałoby wpisany tekst
export function confirmDiscard() {
  return window.confirm('Masz niezapisane zmiany. Odrzucić je?');
}
