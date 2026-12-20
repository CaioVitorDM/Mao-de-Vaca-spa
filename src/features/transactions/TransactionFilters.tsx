import { Icon } from '../../shared/ui/Icon'
import { field } from '../../shared/ui/styles'

export function TransactionFilters({
  query,
  onQueryChange,
  filter,
  onFilterChange,
}: {
  query: string
  onQueryChange: (query: string) => void
  filter: string
  onFilterChange: (filter: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <label className="relative min-w-0 grow sm:max-w-sm">
        <span className="sr-only">Buscar lançamento</span>
        <span className="pointer-events-none absolute top-3 left-3 text-muted">
          <Icon name="search" size={18} />
        </span>
        <input
          className={`${field} pl-10`}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar lançamento"
        />
      </label>
      <select
        aria-label="Filtrar por tipo"
        className={`${field} w-auto`}
        value={filter}
        onChange={(e) => onFilterChange(e.target.value)}
      >
        <option>Todos os tipos</option>
        <option>Receita</option>
        <option>Despesa</option>
      </select>
    </div>
  )
}
