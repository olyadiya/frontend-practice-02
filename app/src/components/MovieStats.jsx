export default function MovieStats({ movies }) {
  const total = movies.length
  const watched = movies.filter(movie => movie.watched).length
  const percent = total === 0 ? 0 : Math.round(watched / total * 100)

  const byCategory = new Map()
  for (const movie of movies) {
    byCategory.set(movie.category, (byCategory.get(movie.category) ?? 0) + 1)
  }

  return (
    <section className="panel" id="statistics-view">
      <h2>Статистика</h2>
      <dl className="stats">
        <div><dt>Всего фильмов</dt><dd>{total}</dd></div>
        <div><dt>Просмотрено</dt><dd>{watched}</dd></div>
        <div><dt>Процент просмотра</dt><dd>{percent}%</dd></div>
      </dl>
      <h3>По категориям</h3>
      {byCategory.size ? (
        <ul>
          {[...byCategory].map(([category, count]) => (
            <li key={category}>{category} — {count}</li>
          ))}
        </ul>
      ) : <p>Пока нет фильмов для подсчёта.</p>}
    </section>
  )
}