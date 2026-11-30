import { CATEGORIES } from '../data/tasks.js';

// Панель поиска, фильтров и сортировки. Состояние живёт в App и приходит через props,
// поэтому фильтры работают совместно (поиск + категория + статус одновременно).
export default function FilterBar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  onReset,
}) {
  return (
    <div className="filter-bar" aria-label="Поиск и фильтры">
      <div className="filter-grid">
        <div className="filter-search">
          <label className="field-label" htmlFor="search">
            Поиск по названию
          </label>
          <input
            id="search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Начните вводить…"
          />
        </div>

        <div>
          <label className="field-label" htmlFor="filter-category">
            Категория
          </label>
          <select id="filter-category" value={category} onChange={(event) => onCategoryChange(event.target.value)}>
            <option value="all">Все категории</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="filter-status">
            Статус
          </label>
          <select id="filter-status" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="all">Все статусы</option>
            <option value="active">Не выполнено</option>
            <option value="done">Выполнено</option>
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="sort">
            Сортировка
          </label>
          <select id="sort" value={sort} onChange={(event) => onSortChange(event.target.value)}>
            <option value="default">По умолчанию</option>
            <option value="title">По названию (А–Я)</option>
            <option value="priority">По приоритету (сначала высокий)</option>
          </select>
        </div>
      </div>

      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Сбросить фильтры
      </button>
    </div>
  );
}