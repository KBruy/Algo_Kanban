// Kto co może zrobić z kartą; te same reguły sprawdza backend

// Tytuł i opis zmienia osoba zgłaszająca, PM panelu albo admin
export function canEditContent(card, user) {
  return (
    user.role === 'admin' ||
    user.id === card.author_id ||
    user.id === card.pm_id
  );
}

// Zadanie usuwa każdy, kto może zmienić jego treść, i osoba przypisana
export function canRemoveCard(card, user) {
  return (
    canEditContent(card, user) ||
    card.assignees.some(({ id }) => id === user.id)
  );
}
