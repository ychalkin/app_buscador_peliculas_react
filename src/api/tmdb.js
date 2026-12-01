const BASE_URL = (
  import.meta.env.VITE_URL_BASE_API || 'https://api.themoviedb.org/3'
).replace(/\/+$/, '')

const API_KEY = import.meta.env.VITE_API_KEY_API
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

const movieDetailCache = new Map()
const collectionCache = new Map()

/**
 * Shared helper to query TMDB REST API v3 endpoints.
 * @param {string} endpoint
 * @param {Record<string, string | number | boolean>} [params]
 * @returns {Promise<any>}
 */
async function fetchFromTmdb(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error('Falta configurar VITE_API_KEY_API en las variables de entorno.')
  }

  const normalizedEndpoint = endpoint.replace(/^\/+/, '')
  const url = new URL(`${BASE_URL}/${normalizedEndpoint}`)
  url.searchParams.set('api_key', API_KEY)

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value))
    }
  }

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error(
      `Error al consultar TMDB (${response.status} ${response.statusText})`
    )
  }

  return response.json()
}

/**
 * Normalize text for accent-insensitive and punctuation-insensitive comparisons.
 * @param {string} text
 * @returns {string}
 */
function normalizeText(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const STOP_WORDS = new Set([
  'el',
  'la',
  'los',
  'las',
  'de',
  'del',
  'y',
  'en',
  'a',
  'the',
  'of',
  'and',
  'coleccion',
  'collection',
  'saga',
])

function getSignificantTokens(text) {
  return normalizeText(text)
    .split(' ')
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token))
}

/**
 * Compare two movies in ascending chronological order by release year / date.
 * Movies without a release date are placed at the end.
 * @param {object} a
 * @param {object} b
 * @returns {number}
 */
export function compareByReleaseDateAsc(a, b) {
  const yearA = a.release_date
    ? Number.parseInt(a.release_date.slice(0, 4), 10)
    : Number.POSITIVE_INFINITY
  const yearB = b.release_date
    ? Number.parseInt(b.release_date.slice(0, 4), 10)
    : Number.POSITIVE_INFINITY

  if (yearA !== yearB) {
    return yearA - yearB
  }

  const dateA = a.release_date || '9999-99-99'
  const dateB = b.release_date || '9999-99-99'
  return dateA.localeCompare(dateB)
}

/**
 * Extract age certification (e.g. 12, PG-13, B) from TMDB release_dates.
 * @param {object} movie
 * @returns {string | null}
 */
export function extractCertification(movie) {
  const results = movie?.release_dates?.results
  if (!Array.isArray(results) || results.length === 0) return null

  const preferredCountries = ['ES', 'MX', 'US']
  for (const country of preferredCountries) {
    const entry = results.find((item) => item.iso_3166_1 === country)
    const cert = entry?.release_dates
      ?.map((item) => item.certification?.trim())
      .find(Boolean)
    if (cert) return cert
  }

  for (const entry of results) {
    const cert = entry?.release_dates
      ?.map((item) => item.certification?.trim())
      .find(Boolean)
    if (cert) return cert
  }

  return null
}

/**
 * Extract main cast names from TMDB movie credits.
 * @param {object} movie
 * @param {number} [limit=3]
 * @returns {Array<string>}
 */
export function extractMainCast(movie, limit = 3) {
  const cast = movie?.credits?.cast
  if (!Array.isArray(cast)) return []
  return cast
    .slice(0, limit)
    .map((member) => member?.name)
    .filter(Boolean)
}

/**
 * Build full TMDB poster URL.
 * @param {string | null | undefined} posterPath
 * @param {string} [size='w500']
 * @returns {string | null}
 */
export function getPosterUrl(posterPath, size = 'w500') {
  if (!posterPath) return null
  return `${IMAGE_BASE_URL}/${size}${posterPath}`
}

/**
 * Fetch detailed information (including credits and release_dates) for a movie.
 * Results are cached per movie id and language.
 * @param {string | number} id
 * @param {object} [options]
 * @param {string} [options.language='es-ES']
 * @returns {Promise<object>}
 */
export async function getMovieDetail(id, { language = 'es-ES' } = {}) {
  if (!id && id !== 0) {
    throw new Error('Se requiere un ID de película válido.')
  }

  const cacheKey = `${id}:${language}`
  if (movieDetailCache.has(cacheKey)) {
    return movieDetailCache.get(cacheKey)
  }

  const request = fetchFromTmdb(`/movie/${encodeURIComponent(id)}`, {
    language,
    append_to_response: 'credits,release_dates',
  }).catch((error) => {
    movieDetailCache.delete(cacheKey)
    throw error
  })

  movieDetailCache.set(cacheKey, request)
  return request
}

/**
 * Fetch a TMDB collection by id (cached).
 * @param {number | string} collectionId
 * @param {string} [language='es-ES']
 * @returns {Promise<object>}
 */
async function getCollectionDetail(collectionId, language = 'es-ES') {
  const cacheKey = `${collectionId}:${language}`
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey)
  }

  const request = fetchFromTmdb(`/collection/${encodeURIComponent(collectionId)}`, {
    language,
  }).catch((error) => {
    collectionCache.delete(cacheKey)
    throw error
  })

  collectionCache.set(cacheKey, request)
  return request
}

/**
 * Enrich a list of TMDB movies with classification and main cast details.
 * @param {Array<object>} movies
 * @param {object} [options]
 * @param {string} [options.language='es-ES']
 * @returns {Promise<Array<object>>}
 */
async function enrichMoviesWithDetails(movies, { language = 'es-ES' } = {}) {
  if (!Array.isArray(movies) || movies.length === 0) return []

  const settled = await Promise.allSettled(
    movies.map((movie) => getMovieDetail(movie.id, { language }))
  )

  return movies.map((movie, index) => {
    const result = settled[index]
    const detail = result.status === 'fulfilled' ? result.value : null
    const merged = detail ? { ...movie, ...detail } : movie

    return {
      ...merged,
      certification: extractCertification(merged),
      mainCast: extractMainCast(merged, 3),
    }
  })
}

/**
 * Determine whether a collection name from /search/collection genuinely matches the query.
 * @param {string} collectionName
 * @param {string} query
 * @returns {boolean}
 */
function collectionMatchesQuery(collectionName, query) {
  const normalizedQuery = normalizeText(query)
  const normalizedName = normalizeText(collectionName)
  if (!normalizedQuery || !normalizedName) return false

  const spinoffMarkers = ['lego', 'robot chicken', 'animacion', 'parody']
  for (const marker of spinoffMarkers) {
    if (normalizedName.includes(marker) && !normalizedQuery.includes(marker)) {
      return false
    }
  }

  if (normalizedName.includes(normalizedQuery)) {
    return true
  }

  const queryTokens = getSignificantTokens(query)
  if (queryTokens.length === 0) return false

  return queryTokens.every((token) => normalizedName.includes(token))
}

/**
 * Fetch popular movies from TMDB (enriched with classification and main cast).
 * @param {object} [options]
 * @param {number} [options.page=1]
 * @param {string} [options.language='es-ES']
 * @returns {Promise<{ page: number, results: Array<object>, total_pages: number, total_results: number }>}
 */
export async function getPopularMovies({ page = 1, language = 'es-ES' } = {}) {
  const data = await fetchFromTmdb('/movie/popular', { page, language })
  const enriched = await enrichMoviesWithDetails(data.results ?? [], { language })
  return { ...data, results: enriched }
}

/**
 * Search movies on TMDB. When the query corresponds to a film saga,
 * identifies all movies in that saga and sorts them chronologically ascending
 * by release year/date.
 * @param {string} query
 * @param {object} [options]
 * @param {number} [options.page=1]
 * @param {string} [options.language='es-ES']
 * @returns {Promise<{ page: number, results: Array<object>, total_pages: number, total_results: number, isSaga?: boolean, sagaName?: string | null }>}
 */
export async function searchMovies(query, { page = 1, language = 'es-ES' } = {}) {
  const trimmedQuery = typeof query === 'string' ? query.trim() : ''

  if (!trimmedQuery) {
    return {
      page: 1,
      results: [],
      total_pages: 0,
      total_results: 0,
      isSaga: false,
      sagaName: null,
    }
  }

  const [movieSearchData, collectionSearchData] = await Promise.all([
    fetchFromTmdb('/search/movie', {
      query: trimmedQuery,
      page,
      language,
      include_adult: false,
    }),
    fetchFromTmdb('/search/collection', {
      query: trimmedQuery,
      page: 1,
      language,
    }),
  ])

  const baseMovies = movieSearchData.results ?? []
  const topMovies = baseMovies.slice(0, 6)

  // Inspect top movie hits to discover belongs_to_collection and enrich details
  const topDetails = await enrichMoviesWithDetails(topMovies, { language })

  // Count how many top search results belong to each TMDB collection
  const collectionHits = new Map()
  for (const movie of topDetails) {
    const col = movie.belongs_to_collection
    if (!col?.id) continue
    const existing = collectionHits.get(col.id) || { count: 0, name: col.name }
    collectionHits.set(col.id, { count: existing.count + 1, name: col.name })
  }

  // Gather saga collection IDs from top movie hits (by hit count) and /search/collection
  const sagaCollectionIds = new Set()
  const sagaNames = []

  const sortedCollectionHits = Array.from(collectionHits.entries()).sort(
    (a, b) => b[1].count - a[1].count
  )

  for (const [colId, info] of sortedCollectionHits) {
    if (info.count >= 2) {
      sagaCollectionIds.add(colId)
      if (info.name && !sagaNames.includes(info.name)) {
        sagaNames.push(info.name)
      }
    }
  }

  const matchingSearchCollections = (collectionSearchData.results ?? []).filter(
    (col) => collectionMatchesQuery(col.name, trimmedQuery)
  )

  for (const col of matchingSearchCollections) {
    sagaCollectionIds.add(col.id)
    if (col.name && !sagaNames.includes(col.name)) {
      sagaNames.push(col.name)
    }
  }

  // Also detect saga if the user searched a specific film title belonging to a collection
  if (sagaCollectionIds.size === 0 && topDetails[0]?.belongs_to_collection?.id) {
    const topMovie = topDetails[0]
    const normalizedTitle = normalizeText(topMovie.title || topMovie.original_title || '')
    const normalizedQuery = normalizeText(trimmedQuery)
    if (normalizedTitle.includes(normalizedQuery)) {
      sagaCollectionIds.add(topMovie.belongs_to_collection.id)
      if (topMovie.belongs_to_collection.name) {
        sagaNames.push(topMovie.belongs_to_collection.name)
      }
    }
  }

  if (sagaCollectionIds.size > 0) {
    const collections = await Promise.allSettled(
      Array.from(sagaCollectionIds).map((colId) =>
        getCollectionDetail(colId, language)
      )
    )

    const sagaMoviesMap = new Map()
    for (const res of collections) {
      if (res.status !== 'fulfilled') continue
      for (const part of res.value.parts ?? []) {
        if (!sagaMoviesMap.has(part.id)) {
          sagaMoviesMap.set(part.id, part)
        }
      }
    }

    if (sagaMoviesMap.size > 1) {
      const sortedSagaMovies = Array.from(sagaMoviesMap.values()).sort(
        compareByReleaseDateAsc
      )
      const enrichedSagaMovies = await enrichMoviesWithDetails(sortedSagaMovies, {
        language,
      })

      return {
        ...movieSearchData,
        results: enrichedSagaMovies,
        total_results: enrichedSagaMovies.length,
        isSaga: true,
        sagaName: sagaNames[0] || null,
      }
    }
  }

  // Fallback: standard movie search results enriched with details
  const remainingMovies = baseMovies.slice(6)
  const enrichedRemaining = await enrichMoviesWithDetails(remainingMovies, {
    language,
  })

  return {
    ...movieSearchData,
    results: [...topDetails, ...enrichedRemaining],
    isSaga: false,
    sagaName: null,
  }
}
