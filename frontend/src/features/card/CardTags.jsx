import { CardPicker } from '@/features/card/CardPicker';
import { Badge } from '@/shared/ui/Badge';

// options to tagi, z których można wybierać
export function CardTags({ tags, options, onToggle }) {
  return (
    <CardPicker
      label="Tagi"
      action="Dodaj lub usuń tag"
      placeholder="Szukaj tagu"
      shape="badge"
      options={options.map(({ id, name }) => ({ value: id, label: name }))}
      ids={tags.map(({ id }) => id)}
      onToggle={onToggle}
      className="flex-wrap gap-1.5"
    >
      {(tagId) => (
        <Badge tone="outline">
          {options.find(({ id }) => id === tagId).name}
        </Badge>
      )}
    </CardPicker>
  );
}
