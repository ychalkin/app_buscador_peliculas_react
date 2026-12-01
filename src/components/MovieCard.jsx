import { Link } from 'react-router-dom'
import { extractCertification, extractMainCast, getPosterUrl } from '../api/tmdb'
import './MovieCard.css'

/**
 * Movie card displaying poster, release year, rating/classification,
 * title, 3-line truncated synopsis, and main cast.
 * @param {{ movie: object }} props
 */
export function MovieCard({ movie }) {
  const title = movie.title || movie.original_title || 'Título no disponible'
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'N/D'
  const overview = movie.overview?.trim() || 'Sin sinopsis disponible.'
  const posterUrl = getPosterUrl(movie.poster_path)

  const score =
    typeof movie.vote_average === 'number' && movie.vote_average > 0
      ? movie.vote_average.toFixed(1)
      : 'N/D'
  const certification = movie.certification ?? extractCertification(movie)
  const mainCast =
    Array.isArray(movie.mainCast) && movie.mainCast.length > 0
      ? movie.mainCast
      : extractMainCast(movie, 3)

  return (
    <Link to={`/movie/${movie.id}`} className="movie-card">
      <div className="movie-card__poster-wrapper">
        <span className="movie-card__year">{year}</span>
        <span className="movie-card__rating" aria-label={`Calificación ${score}`}>
          ★ {score}
        </span>

        {posterUrl ? (
          <img
            className="movie-card__poster"
            src={posterUrl}
            alt={`Póster de ${title}`}
            loading="lazy"
          />
        ) : (
          <div
            className="movie-card__poster-fallback"
            aria-label={`Sin póster para ${title}`}
          >
            <span>Sin póster disponible</span>
          </div>
        )}
      </div>

      <div className="movie-card__content">
        <div className="movie-card__meta">
          <span className="movie-card__classification">
            {certification ? `Clasif. ${certification}` : `★ ${score}`}
          </span>
        </div>

        <h2 className="movie-card__title">{title}</h2>
        <p className="movie-card__overview">{overview}</p>

        <div className="movie-card__cast">
          <span className="movie-card__cast-label">Elenco:</span>{' '}
          <span className="movie-card__cast-list">
            {mainCast.length > 0 ? mainCast.join(', ') : 'No disponible'}
          </span>
        </div>
      </div>
    </Link>
  )
}
