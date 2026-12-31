// 0 -> dziś, 1 -> 1 dzień, reszta -> N dni
export function formatDays(days) {
  if (days === 0) return 'dziś';
  return days === 1 ? '1 dzień' : `${days} dni`;
}

// '2026-10-30' albo dokładny czas z backendu -> 30.10.2026
export function formatDate(iso) {
  // sama data bez godziny byłaby czytana jako północ UTC, a nie nasza
  const date = new Date(iso.length === 10 ? `${iso}T00:00` : iso);
  return date.toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// dokładny czas z backendu -> 30.10.2026, 14:05
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// '2026-10-30' -> 30.10
export function formatShortDate(isoDate) {
  const [, month, day] = isoDate.split('-');
  return `${day}.${month}`;
}
