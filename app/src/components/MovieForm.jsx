import { useState } from 'react'
import { categories, priorityLabels } from '../seedMovies.js'

const emptyMovie = {
  title: '',
  category: categories[0],
  priority: 'medium',
  watched: false,
}

export default function MovieForm({ movie, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => movie ?? emptyMovie)
  const [error, setError] = useState('')

  function update(field, value) {
    setDraft(current => ({ ...current, [field]: value }))
    if (field === 'title') setError('')
  }

  async function submit(event) {
    event.preventDefault()
    const title = draft.title.trim()

    if (!title) {
      setError('Введите название фильма.')
      return
    }

    if (!(await onSave({ ...draft, title }))) return
    setDraft(emptyMovie)
    setError('')
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{movie ? 'Редактировать фильм' : 'Добавить фильм'}</h2>

      <label>
        Название
        <input maxLength={150} value={draft.title} onChange={event => update('title', event.target.value)} />
      </label>

      <label>
        Категория
        <select value={draft.category} onChange={event => update('category', event.target.value)}>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
      </label>

      <label>
        Приоритет
        <select value={draft.priority} onChange={event => update('priority', event.target.value)}>
          {Object.entries(priorityLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label className="check">
        <input
          type="checkbox"
          checked={draft.watched}
          onChange={event => update('watched', event.target.checked)}
        />
        Просмотрен
      </label>

      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="submit">{movie ? 'Сохранить' : 'Добавить'}</button>
        {movie && <button type="button" onClick={onCancel}>Отмена</button>}
      </div>
    </form>
  )
}