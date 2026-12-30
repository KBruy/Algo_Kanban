// Układanie kart w kolumnach w trakcie przeciągania, bez pytania backendu

export function findCard(columns, cardId) {
  for (const column of columns) {
    const index = column.cards.findIndex(({ id }) => id === cardId);
    if (index >= 0) return { column, index, card: column.cards[index] };
  }
  return null;
}

// Nowe kolumny z kartą wstawioną do columnId na miejsce index
export function placeCard(columns, cardId, columnId, index) {
  const { card } = findCard(columns, cardId);

  return columns.map((column) => {
    const cards = column.cards.filter(({ id }) => id !== cardId);
    if (column.id === columnId) cards.splice(index, 0, card);
    return { ...column, cards };
  });
}

// Pozycja dla backendu (liczona od 1) policzona z widocznych sąsiadów, bo między
// nimi mogą być karty ukryte przez filtr albo archiwum. Backend najpierw wyjmuje
// kartę, więc w tej samej kolumnie karty stojące za nią przesuwają się o jeden
export function targetPosition(columns, cardId) {
  const { column, index, card } = findCard(columns, cardId);
  const settled = (other) =>
    column.id === card.column_id && other.position > card.position
      ? other.position - 1
      : other.position;

  const next = column.cards[index + 1];
  if (next) return settled(next);
  const previous = column.cards[index - 1];
  return previous ? settled(previous) + 1 : 1;
}
