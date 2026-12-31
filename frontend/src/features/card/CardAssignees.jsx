import { CardPicker } from '@/features/card/CardPicker';
import { Person } from '@/shared/ui/Person';

// inDone: w kolumnie Done backend nie pozwala zmieniać osób
export function CardAssignees({ assignees, members, inDone, onToggle }) {
  const ids = assignees.map(({ id }) => id);
  // zablokowane konto można już tylko zdjąć z karty
  const people = members.filter(
    ({ user_id, is_active }) => is_active || ids.includes(user_id),
  );

  return (
    <CardPicker
      label="Przypisani"
      action="Przypisz osobę lub ją usuń"
      addText="Przypisz osobę"
      placeholder="Szukaj osoby"
      options={people.map(({ user_id, first_name, last_name }) => ({
        value: user_id,
        label: `${first_name} ${last_name}`,
      }))}
      ids={ids}
      onToggle={onToggle}
      locked={inDone && 'W Done nie można zmieniać osób'}
      className="flex-col gap-2"
    >
      {(id) => <Person person={people.find((one) => one.user_id === id)} />}
    </CardPicker>
  );
}
