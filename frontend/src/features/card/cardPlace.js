import { formatDays } from '@/shared/lib/dates';

// „Projekt A · In progress · 2 dni w tym statusie”. Nazwy bierze z tablicy;
// gdy karty tam nie ma (np. link do innej kategorii), zostaje to, co wiadomo
export function describePlace(card, { panels, columns }) {
  const days = card.days_in_status;

  return [
    panels.find(({ id }) => id === card.panel_id)?.name,
    columns.find(({ id }) => id === card.column_id)?.name,
    `${days === 0 ? 'od dziś' : formatDays(days)} w tym statusie`,
    card.is_archived && 'w archiwum',
  ]
    .filter(Boolean)
    .join(' · ');
}

// Karta, którą tablica już ma, żeby okno nie zaczynało od „Wczytywanie…”
export function findOnBoard({ panels }, cardId) {
  return panels
    .flatMap(({ columns }) => columns.flatMap(({ cards }) => cards))
    .find(({ id }) => id === cardId);
}

// Powód, dla którego backend nie pozwoli zmienić statusu; pusty, gdy można
export function statusLock(card, { panels, members }) {
  const isActive = ({ id }) =>
    members.find(({ user_id }) => user_id === id)?.is_active;

  if (card.is_archived) return 'Karta jest w archiwum';
  if (!panels.some(({ id }) => id === card.panel_id)) {
    return 'Panel karty jest zamknięty';
  }
  return card.assignees.some(isActive) ? '' : 'Najpierw przypisz osobę';
}
