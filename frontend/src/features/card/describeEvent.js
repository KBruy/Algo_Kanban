import { formatDate } from '@/shared/lib/dates';

const change = (what, show = (value) => value) => {
  return ({ old_value, new_value }) =>
    `${what}: ${old_value ? show(old_value) : 'brak'} → ${new_value ? show(new_value) : 'brak'}`;
};

// Opis bez „zmienił/zmieniła”, bo płci osoby nie znamy
const TEXTS = {
  created: () => 'utworzenie zadania',
  title_changed: change('zmiana tytułu', (title) => `„${title}”`),
  description_changed: () => 'zmiana opisu',
  priority_changed: change('zmiana priorytetu'),
  deadline_changed: change('zmiana deadline’u', formatDate),
  effort_changed: change('zmiana effortu'),
  column_changed: change('zmiana statusu'),
  panel_changed: change('zmiana panelu'),
  assignee_added: ({ target_user }) => `przypisanie osoby: ${target_user}`,
  assignee_removed: ({ target_user }) =>
    `usunięcie przypisania: ${target_user}`,
  tag_added: ({ new_value }) => `dodanie tagu: ${new_value}`,
  tag_removed: ({ old_value }) => `usunięcie tagu: ${old_value}`,
  restored_from_archive: () => 'przywrócenie z archiwum',
};

// Zdarzenie z logu karty jako tekst, np. „zmiana effortu: brak → M”
export function describeEvent(event) {
  return TEXTS[event.type](event);
}
