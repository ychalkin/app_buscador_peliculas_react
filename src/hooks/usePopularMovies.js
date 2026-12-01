import { useEffect, useState } from 'react'
import { getPopularMovies } from '../api/tmdb'

/**
 * Custom hook to fetch popular movies from TMDB.
 * @param {object} [options]
 * @param {number} [options.page=1]
 * @param {string} [options.language='es-ES']
 * @returns {{ movies: Array<object>, loading: boolean, error: string | null }}
 */
export function usePopularMovies({ page = 1, language = 'es-ES' } = {}) {
  const requestKey = `${page}:${language}`
  const [state, setState] = useState({
    key: null,
    movies: [],
    error: null,
  })

  useEffect(() => {
    let isMounted = true

    async function fetchMovies() {
      try {
        const data = await getPopularMovies({ page, language })
        if (isMounted) {
          setState({
            key: requestKey,
            movies: data.results ?? [],
            error: null,
          })
        }
      } catch (err) {
        if (isMounted) {
          setState({
            key: requestKey,
            movies: [],
            error:
              err instanceof Error
                ? err.message
                : 'Error al cargar las películas populares.',
          })
        }
      }
    }

    fetchMovies()

    return () => {
      isMounted = false
    }
  }, [page, language, requestKey])

  const loading = state.key !== requestKey

  return {
    movies: state.movies,
    loading,
    error: loading ? null : state.error,
  }
}
