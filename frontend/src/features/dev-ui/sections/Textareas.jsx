import { TextareaField } from '@/shared/ui/TextareaField';

export const title = 'Większe pola tekstowe';

export function Preview() {
  return (
    <div className="max-w-xl space-y-4">
      <TextareaField
        label="Opis zadania"
        rows={8}
        placeholder="Co jest do zrobienia?"
      />
      <TextareaField label="Komentarz" error="Komentarz nie może być pusty" />
      <TextareaField label="Opis" defaultValue="Tylko do odczytu" disabled />
    </div>
  );
}
