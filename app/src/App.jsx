import { useEffect, useState } from 'react'
import MovieCard from './components/MovieCard.jsx'
import MovieFilters from './components/MovieFilters.jsx'
import MovieForm from './components/MovieForm.jsx'
import MovieStats from './components/MovieStats.jsx'
import { priorityOrder } from './seedMovies.js'
import './App.css'

import { api } from './api.js'
const initialFilters = { query: '', category: 'all', status: 'all', sort: 'title' }

export default function App() {
  const [movies, setMovies] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [activeTab, setActiveTab] = useState('list')
  const [editing, setEditing] = useState(null)

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    api.list()
      .then(data => { if (active) setMovies(data) })
      .catch(() => { if (active) setError('Не удалось загрузить фильмы. Проверьте FastAPI и обновите список.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reload])

  function refresh() {
    setEditing(null)
    setError('')
    setLoading(true)
    setReload(value => value + 1)
  }

  const query = filters.query.trim().toLocaleLowerCase()
  const visibleMovies = movies.filter(movie => {
    const titleMatches = movie.title.toLocaleLowerCase().includes(query)
    const categoryMatches = filters.category === 'all' || movie.category === filters.category
    const statusMatches = filters.status === 'all' ||
      movie.watched === (filters.status === 'watched')
    return titleMatches && categoryMatches && statusMatches
  })

  visibleMovies.sort((first, second) => {
    const byTitle = first.title.localeCompare(second.title, 'ru', { sensitivity: 'base' })
    if (filters.sort === 'priority') {
      return priorityOrder[first.priority] - priorityOrder[second.priority] || byTitle
    }
    return byTitle
  })

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(err instanceof TypeError ? 'Нет связи с сервером.' : err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  function replaceMovie(updated) {
    setMovies(current => current.map(item => item.id === updated.id ? updated : item))
  }

  function saveMovie({ title, category, priority, watched }) {
    const data = { title, category, priority, watched }
    return run(async () => {
      if (editing) {
        replaceMovie(await api.update(editing.id, data))
        setEditing(null)
      } else {
        const created = await api.create(data)
        setMovies(current => [...current, created])
      }
    })
  }

  function toggleMovie(id) {
    const current = movies.find(item => item.id === id)
    return run(async () => {
      replaceMovie(await api.update(id, { watched: !current.watched }))
      if (editing?.id === id) setEditing(null)
    })
  }

  function removeMovie(movie) {
    if (!window.confirm('Удалить «' + movie.title + '»?')) return
    return run(async () => {
      await api.remove(movie.id)
      setMovies(current => current.filter(item => item.id !== movie.id))
      if (editing?.id === movie.id) setEditing(null)
    })
  }

  function updateFilter(field, value) {
    setFilters(current => ({ ...current, [field]: value }))
  }

  return (
    <main className="tracker">
      <header>
        <h1>Кинодневник</h1>
      </header>

      <nav className="actions" aria-label="Разделы трекера">
        <button type="button" aria-pressed={activeTab === 'list'} onClick={() => setActiveTab('list')}>
          Список
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'statistics'}
          onClick={() => setActiveTab('statistics')}
        >
          Статистика
        </button>
        <button type="button" disabled={loading || busy} onClick={refresh}>Обновить список</button>
      </nav>
      {loading && <p role="status">Загрузка фильмов…</p>}
      {busy && <p role="status">Сохранение…</p>}
      {error && <p role="alert">{error}</p>}
      <div inert={busy || loading} style={{ display: 'contents' }}>

      {activeTab === 'list' ? (
        <>
          <div className="controls">
            <MovieForm
              key={editing?.id ?? 'new'}
              movie={editing}
              onSave={saveMovie}
              onCancel={() => setEditing(null)}
            />
            <MovieFilters
              filters={filters}
              onChange={updateFilter}
              onReset={() => setFilters(initialFilters)}
            />
          </div>

          <section aria-labelledby="list-title">
            <h2 id="list-title">Фильмы</h2>
            {visibleMovies.length ? (
              <ul className="movie-grid">
                {visibleMovies.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onToggle={toggleMovie}
                    onEdit={setEditing}
                    onRemove={removeMovie}
                  />
                ))}
              </ul>
            ) : <p role="status">Фильмы по этим условиям не найдены.</p>}
          </section>
        </>
      ) : <MovieStats movies={movies} />}
      </div>
    </main>
  )
}