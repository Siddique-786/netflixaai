// TMDB API utility functions
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG  = 'https://image.tmdb.org/t/p';

const buildUrl = (path, params = {}) => {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set('api_key', apiKey);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
};

export const tmdbImage   = (path, size = 'w500')  => path ? `${TMDB_IMG}/${size}${path}` : null;
export const tmdbBackdrop = (path)                 => path ? `${TMDB_IMG}/original${path}` : null;

// ── Movie endpoints ────────────────────────────────
export const fetchTrending      = () => fetch(buildUrl('/trending/movie/week')).then(r => r.json());
export const fetchTopRated      = () => fetch(buildUrl('/movie/top_rated')).then(r => r.json());
export const fetchActionMovies  = () => fetch(buildUrl('/discover/movie', { with_genres: '28', sort_by: 'popularity.desc' })).then(r => r.json());
export const fetchMovieVideos   = (id) => fetch(buildUrl(`/movie/${id}/videos`)).then(r => r.json());
export const fetchMovieDetails  = (id) => fetch(buildUrl(`/movie/${id}`)).then(r => r.json());
export const fetchRecommendations = (id) => fetch(buildUrl(`/movie/${id}/recommendations`)).then(r => r.json());
export const fetchByGenre       = (genreId) => fetch(buildUrl('/discover/movie', { with_genres: String(genreId), sort_by: 'popularity.desc' })).then(r => r.json());
export const searchMovies       = (query) => fetch(buildUrl('/search/movie', { query })).then(r => r.json());
export const fetchNowPlaying    = () => fetch(buildUrl('/movie/now_playing')).then(r => r.json());

// ── TV endpoints ───────────────────────────────────
export const fetchTVPopular        = () => fetch(buildUrl('/tv/popular')).then(r => r.json());
export const fetchTVTopRated       = () => fetch(buildUrl('/tv/top_rated')).then(r => r.json());
export const fetchTVTrending       = () => fetch(buildUrl('/trending/tv/week')).then(r => r.json());
export const fetchTVAiringToday    = () => fetch(buildUrl('/tv/airing_today')).then(r => r.json());
export const fetchTVVideos         = (id) => fetch(buildUrl(`/tv/${id}/videos`)).then(r => r.json());
export const searchTV              = (query) => fetch(buildUrl('/search/tv', { query })).then(r => r.json());
