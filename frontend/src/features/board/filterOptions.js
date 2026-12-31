// Opcje filtrów; wartości są tekstem, bo tak wracają z adresu.
// undefined zostaje undefined, czyli „jeszcze się wczytuje”

export function personOptions(members) {
  return members
    ?.filter(({ is_active }) => is_active)
    .map(({ user_id, first_name, last_name }) => ({
      value: String(user_id),
      label: `${first_name} ${last_name}`,
    }));
}

export function tagOptions(tags) {
  return tags?.map(({ id, name }) => ({ value: String(id), label: name }));
}
