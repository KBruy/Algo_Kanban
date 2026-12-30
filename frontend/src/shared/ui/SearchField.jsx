import { SearchIcon } from '@/shared/icons/SearchIcon';
import { useDelayedText } from '@/shared/lib/useDelayedText';
import { Input } from '@/shared/ui/Input';

// Pole szukania z lupą; label czyta tylko czytnik ekranu, widać placeholder.
// onSearch dostaje tekst po krótkiej przerwie w pisaniu
export function SearchField({ label, value, onSearch, ...props }) {
  const [text, setText] = useDelayedText(value, onSearch);

  return (
    <div className="relative">
      <SearchIcon className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" />
      <Input
        type="search"
        aria-label={label}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="pl-9"
        {...props}
      />
    </div>
  );
}
