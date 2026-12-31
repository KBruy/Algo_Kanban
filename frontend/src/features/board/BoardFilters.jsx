import { personOptions, tagOptions } from '@/features/board/filterOptions';
import { FilterSelect } from '@/features/board/FilterSelect';
import { PRIORITY_OPTIONS } from '@/features/card/cardOptions';
import { Button } from '@/shared/ui/Button';
import { SearchField } from '@/shared/ui/SearchField';

// Pasek filtrów nad panelami; members i tags mogą się jeszcze wczytywać
export function BoardFilters({ filters, members, tags }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="max-w-72 min-w-48 flex-1">
        <SearchField
          label="Szukaj kart"
          placeholder="Szukaj w tytule albo #numer"
          maxLength={150}
          value={filters.get('q')[0] ?? ''}
          onSearch={(q) => filters.change('q', q ? [q] : [])}
        />
      </div>
      <FilterSelect
        filters={filters}
        name="assignee_ids"
        label="Osoba"
        options={personOptions(members)}
        searchable
      />
      <FilterSelect
        filters={filters}
        name="tag_ids"
        label="Tag"
        options={tagOptions(tags)}
      />
      <FilterSelect
        filters={filters}
        name="priorities"
        label="Priorytet"
        options={PRIORITY_OPTIONS}
      />
      {filters.query && (
        <div className="ml-auto">
          <Button variant="link" onClick={filters.clear}>
            Wyczyść filtry
          </Button>
        </div>
      )}
    </div>
  );
}
