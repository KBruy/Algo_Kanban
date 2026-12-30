// małe litery bez polskich znaków; ł nie rozkłada się na l i kreskę, więc osobno
function simplify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('ł', 'l');
}

// Czy text zawiera każde wpisane słowo, w dowolnej kolejności:
// „kowal an” pasuje do „Anna Kowalska”
export function matchesText(text, typed) {
  const target = simplify(text);
  return simplify(typed)
    .split(/\s+/)
    .every((word) => target.includes(word));
}
