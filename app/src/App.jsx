import { useEffect, useState } from 'react'
import MovieCard from './components/MovieCard.jsx'
import MovieFilters from './components/MovieFilters.jsx'
import MovieForm from './components/MovieForm.jsx'
import MovieStats from './components/MovieStats.jsx'
import { priorityOrder, seedMovies } from './seedMovies.js'
import './App.css'

const storageKey = 'tracker-items'
const initialFilters = { query: '', category: 'all', status: 'all', sort: 'title' }

function loadMovies() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return seedMovies
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : seedMovies
  } catch {
    return seedMovies
  }
}

export default function App() {
  const [movies, setMovies] = useState(loadMovies)
  const [filters, setFilters] = useState(initialFilters)
  const [activeTab, setActiveTab] = useState('list')
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(movies))
  }, [movies])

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

  function saveMovie(draft) {
    if (editing) {
      const updated = { ...draft, id: editing.id }
      setMovies(current => current.map(movie => movie.id === editing.id ? updated : movie))
      setEditing(null)
    } else {
      const newMovie = { ...draft, id: crypto.randomUUID() }
      setMovies(current => [...current, newMovie])
    }
  }

  function toggleMovie(id) {
    setMovies(current => current.map(movie =>
      movie.id === id ? { ...movie, watched: !movie.watched } : movie
    ))
  }

  function removeMovie(movie) {
    if (!window.confirm('Удалить «' + movie.title + '»?')) return
    setMovies(current => current.filter(item => item.id !== movie.id))
    if (editing?.id === movie.id) setEditing(null)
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
      </nav>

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
    </main>
  )
}