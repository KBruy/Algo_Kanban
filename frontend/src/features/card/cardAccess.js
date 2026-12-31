// Kto co może zrobić z kartą; te same reguły sprawdza backend

// Tytuł i opis zmienia osoba zgłaszająca, PM panelu albo admin
export function canEditContent(card, user) {
  return (
    user.role === 'admin' ||
    user.id === card.author_id ||
    user.id === card.pm_id
  );
}
