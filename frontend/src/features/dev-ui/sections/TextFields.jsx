import { SearchField } from '@/shared/ui/SearchField';
import { TextField } from '@/shared/ui/TextField';

export const title = 'Pola tekstowe';

export function Preview() {
  return (
    <div className="max-w-sm space-y-4">
      <TextField label="Tytuł zadania" placeholder="np. Testy API" />
      <TextField
        label="E-mail"
        type="email"
        defaultValue="jan.nowak"
        error="Wpisz poprawny adres e-mail"
      />
      <TextField label="Indeks" defaultValue="123456" disabled />
      <SearchField
        label="Szukaj"
        placeholder="Szukaj w tytule"
        value=""
        onSearch={() => {}}
      />
    </div>
  );
}
