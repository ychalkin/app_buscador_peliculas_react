import { MovieCard } from './MovieCard'
import './MovieList.css'

/**
 * Responsive grid of MovieCard components.
 * @param {{ movies?: Array<object> }} props
 */
export function MovieList({ movies = [] }) {
  if (!movies.length) {
    return (
      <p className="movie-list__empty">
        No se encontraron películas
      </p>
    )
  }

  return (
    <section className="movie-list" aria-label="Catálogo de películas">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </section>
  )
}
