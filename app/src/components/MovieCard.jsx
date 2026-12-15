import { priorityLabels } from '../seedMovies.js'

export default function MovieCard({ movie, onToggle, onEdit, onRemove }) {
  return (
    <li className="movie-card">
      <h3>{movie.title}</h3>
      <p>{movie.category} · Приоритет: {priorityLabels[movie.priority]}</p>
      <p>{movie.watched ? 'Просмотрен' : 'Хочу посмотреть'}</p>

      <label className="check">
        <input
          type="checkbox"
          checked={movie.watched}
          onChange={() => onToggle(movie.id)}
        />
        Просмотрен
      </label>

      <div className="actions">
        {onEdit && (
          <button type="button" onClick={() => onEdit(movie)}>
            Редактировать
          </button>
        )}
        {onRemove && (
          <button type="button" onClick={() => onRemove(movie)}>
            Удалить
          </button>
        )}
      </div>
    </li>
  )
}