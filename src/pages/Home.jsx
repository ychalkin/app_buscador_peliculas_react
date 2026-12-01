import { useEffect, useState } from 'react'
import { searchMovies } from '../api/tmdb'
import { useDebounce } from '../hooks/useDebounce'
import { usePopularMovies } from '../hooks/usePopularMovies'
import { SearchBar } from '../components/SearchBar'
import { MovieList } from '../components/MovieList'
import './Home.css'

export function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedQuery = useDebounce(searchQuery, 500)
  const trimmedQuery = debouncedQuery.trim()
  const isSearching = Boolean(trimmedQuery)

  const {
    movies: popularMovies,
    loading: popularLoading,
    error: popularError,
  } = usePopularMovies()

  const [searchState, setSearchState] = useState({
    key: '',
    movies: [],
    isSaga: false,
    sagaName: null,
    error: null,
  })

  useEffect(() => {
    if (!trimmedQuery) return

    let isMounted = true

    async function fetchSearchResults() {
      try {
        const data = await searchMovies(trimmedQuery)
        if (isMounted) {
          setSearchState({
            key: trimmedQuery,
            movies: data.results ?? [],
            isSaga: Boolean(data.isSaga),
            sagaName: data.sagaName ?? null,
            error: null,
          })
        }
      } catch (err) {
        if (isMounted) {
          setSearchState({
            key: trimmedQuery,
            movies: [],
            isSaga: false,
            sagaName: null,
            error:
              err instanceof Error
                ? err.message
                : 'Error al buscar películas.',
          })
        }
      }
    }

    fetchSearchResults()

    return () => {
      isMounted = false
    }
  }, [trimmedQuery])

  const searchLoading = isSearching && searchState.key !== trimmedQuery
  const searchError = isSearching && !searchLoading ? searchState.error : null

  const movies = isSearching ? searchState.movies : popularMovies
  const loading = isSearching ? searchLoading : popularLoading
  const error = isSearching ? searchError : popularError
  const showSagaBanner =
    isSearching && !loading && !error && searchState.isSaga && movies.length > 0

  return (
    <main className="home">
      <header className="home__header">
        <h1 className="home__title">Buscador de películas</h1>
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </header>

      {loading && (
        <p className="home__status" role="status">
          {isSearching
            ? 'Buscando películas...'
            : 'Cargando películas populares...'}
        </p>
      )}

      {error && (
        <p className="home__status home__status--error" role="alert">
          No se pudieron cargar las películas: {error}
        </p>
      )}

      {showSagaBanner && (
        <div className="home__saga-banner" role="status">
          <span className="home__saga-badge">Orden cronológico</span>
          <span className="home__saga-text">
            {searchState.sagaName
              ? `${searchState.sagaName} — ${movies.length} películas de la más antigua a la más reciente`
              : `Saga detectada — ${movies.length} películas ordenadas por año de estreno`}
          </span>
        </div>
      )}

      {!loading && !error && <MovieList movies={movies} />}
    </main>
  )
}
