import { SearchField } from '@/shared/ui/SearchField';

// Pasek filtrów nad panelami
export function BoardFilters({ filters }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-80">
        <SearchField
          label="Szukaj kart"
          placeholder="Szukaj w tytule albo #numer"
          maxLength={150}
          value={filters.q}
          onSearch={filters.search}
        />
      </div>
    </div>
  );
}
