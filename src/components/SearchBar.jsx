import './SearchBar.css'

/**
 * Controlled search bar styled after references/home.png.
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {string} [props.placeholder='Buscar por título, director, actor, universo o género...']
 */
export function SearchBar({
  value,
  onChange,
  placeholder = 'Buscar por título, director, actor, universo o género...',
}) {
  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <svg
        className="search-bar__icon"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>

      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Buscar películas"
      />

      <button type="submit" className="search-bar__button">
        <span>Explorar</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z" />
        </svg>
      </button>
    </form>
  )
}
