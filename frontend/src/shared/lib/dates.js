// 0 -> dziś, 1 -> 1 dzień, reszta -> N dni
export function formatDays(days) {
  if (days === 0) return 'dziś';
  return days === 1 ? '1 dzień' : `${days} dni`;
}

// '2026-10-30' -> 30.10
export function formatShortDate(isoDate) {
  const [, month, day] = isoDate.split('-');
  return `${day}.${month}`;
}
