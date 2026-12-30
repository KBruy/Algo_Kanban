// Karty i kolumny mają osobne numery, więc w dnd-kit dostają przedrostki,
// inaczej karta 3 i kolumna 3 byłyby tym samym elementem

export const cardKey = (id) => `card-${id}`;
export const columnKey = (id) => `column-${id}`;

export const isColumnKey = (key) => key.startsWith('column-');
export const toId = (key) => Number(key.split('-')[1]);
