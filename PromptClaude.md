
Actúa como un desarrollador frontend senior que me ayuda a preparar un proyecto
para trabajar con un agente de IA (Antigravity CLI).

## El proyecto
Vamos a construir un buscador de películas llamado **app-buscador-movies-react** usando:
- React + Vite + JavaScript (NO TypeScript)
- CSS normal con variables (NO Tailwind ni librerías de UI)
- La API de TheMovieDB (TMDB), con resultados en español (language=es-MX)

Funcionalidades:
1. Al entrar se muestran las películas populares
2. Una barra de búsqueda que busca películas mientras escribo
3. Cada película se muestra en una tarjeta con póster, título, año y sinopsis
4. (Extra, más adelante) Página de detalle de cada película con react-router-dom

## Lo que YA tengo hecho manualmente
- Proyecto creado con `pnpm create vite`
- Carpetas: src/api, src/components, src/pages, src/hooks, src/styles
- Carpeta references/ en la raíz del proyecto (fuera de src)
- Archivo .env con estas variables (no te doy los valores):
  - VITE_API_KEY_API
  - VITE_URL_BASE_API (termina en "/", ej: https://api.themoviedb.org/3/)

## Mi diseño
- En references/ hay capturas del diseño (imágenes), por ejemplo
  home.png y detalle.png. Son solo referencia visual, no código.

## Lo que necesito
Escríbeme el archivo AGENTS.md para la raíz del proyecto. Debe incluir:
- Reglas de comportamiento del agente (hacer solo lo que se pide, no tocar
  otros archivos, no instalar dependencias sin permiso, no leer archivos
  innecesarios, respuestas cortas sin explicaciones largas)
- Stack y restricciones técnicas
- Estructura de carpetas y qué va en cada una
- Cómo usar las variables de entorno y la URL de imágenes de TMDB
- Cómo usar references/: solo mirar la imagen relevante cuando la tarea
  sea de estilos/UI. Los colores y fuentes se definen una sola vez en
  src/styles/variables.css y los componentes usan esas variables.
 - Siempre que antigravity termine de realizar una tarea, que de un resumen de 5 lineas de lo que hizo
 - No revises el historial de git al menos que te lo pida

Debe ser corto y directo, porque se carga en cada prompt y consume tokens.
NO escribas código de la aplicación, solo el AGENTS.md
