// Dozwolone wartości pól karty, takie same jak w backendzie
const toOptions = (names) =>
  names.map((name) => ({ value: name, label: name }));

export const PRIORITY_OPTIONS = toOptions(['P0', 'P1', 'P2', 'NTH']);

export const EFFORT_OPTIONS = [
  { value: null, label: 'Brak' },
  ...toOptions(['S', 'M', 'L', 'XL']),
];
