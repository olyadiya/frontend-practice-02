import { categories } from '../seedMovies.js'

export default function MovieFilters({ filters, onChange, onReset }) {
  return (
    <section className="panel" aria-labelledby="filters-title">
      <h2 id="filters-title">Поиск и фильтры</h2>

      <label>
        Название
        <input
          type="search"
          placeholder="Например, The Thing"
          value={filters.query}
          onChange={event => onChange('query', event.target.value)}
        />
      </label>

      <label>
        Категория
        <select
          value={filters.category}
          onChange={event => onChange('category', event.target.value)}
        >
          <option value="all">Все категории</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
      </label>

      <label>
        Статус
        <select value={filters.status} onChange={event => onChange('status', event.target.value)}>
          <option value="all">Все статусы</option>
          <option value="watched">Просмотрен</option>
          <option value="planned">Хочу посмотреть</option>
        </select>
      </label>

      <label>
        Сортировка
        <select value={filters.sort} onChange={event => onChange('sort', event.target.value)}>
          <option value="title">По названию</option>
          <option value="priority">По приоритету</option>
        </select>
      </label>

      <button type="button" onClick={onReset}>Сбросить фильтры</button>
    </section>
  )
}