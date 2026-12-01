import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  extractCertification,
  extractMainCast,
  getMovieDetail,
  getPosterUrl,
} from '../api/tmdb'

export function MovieDetail() {
  const { id } = useParams()
  const [state, setState] = useState({
    key: null,
    movie: null,
    error: null,
  })

  useEffect(() => {
    let isMounted = true

    async function fetchDetail() {
      try {
        const data = await getMovieDetail(id)
        if (isMounted) {
          setState({
            key: id,
            movie: data,
            error: null,
          })
        }
      } catch (err) {
        if (isMounted) {
          setState({
            key: id,
            movie: null,
            error:
              err instanceof Error
                ? err.message
                : 'Error al cargar el detalle de la película.',
          })
        }
      }
    }

    fetchDetail()

    return () => {
      isMounted = false
    }
  }, [id])

  const loading = state.key !== id
  const error = loading ? null : state.error
  const movie = loading ? null : state.movie

  if (loading) {
    return (
      <main>
        <p role="status">Cargando detalle de la película...</p>
      </main>
    )
  }

  if (error || !movie) {
    return (
      <main>
        <p role="alert">
          No se pudo cargar la película: {error || 'Película no encontrada.'}
        </p>
      </main>
    )
  }

  const title = movie.title || movie.original_title || 'Título no disponible'
  const posterUrl = getPosterUrl(movie.poster_path)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'N/D'
  const genres =
    movie.genres?.length > 0
      ? movie.genres.map((genre) => genre.name).join(', ')
      : 'Sin géneros'
  const runtime = movie.runtime ? `${movie.runtime} min` : 'N/D'
  const certification = extractCertification(movie)
  const score =
    typeof movie.vote_average === 'number' && movie.vote_average > 0
      ? movie.vote_average.toFixed(1)
      : 'N/D'
  const classification = certification
    ? `${certification} (★ ${score})`
    : `★ ${score}`
  const cast = extractMainCast(movie, 5)
  const overview = movie.overview?.trim() || 'Sin sinopsis disponible.'

  return (
    <main>
      <h1>{title}</h1>

      {posterUrl ? (
        <img src={posterUrl} alt={`Póster de ${title}`} />
      ) : (
        <p>Sin póster disponible</p>
      )}

      <p>Año: {year}</p>
      <p>Clasificación: {classification}</p>
      <p>Géneros: {genres}</p>
      <p>Duración: {runtime}</p>
      <p>
        Elenco principal: {cast.length > 0 ? cast.join(', ') : 'No disponible'}
      </p>
      <p>Sinopsis: {overview}</p>
    </main>
  )
}
