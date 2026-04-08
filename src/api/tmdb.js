// TMDB API utility functions
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const buildUrl = (path, params = {}) => {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
};

export const tmdbImage = (path, size = 'w500') =>
  path ? `${TMDB_IMG}/${size}${path}` : null;

export const tmdbBackdrop = (path) =>
  path ? `${TMDB_IMG}/original${path}` : null;

export const fetchTrending = () =>
  fetch(buildUrl('/trending/movie/week')).then((r) => r.json());

export const fetchTopRated = () =>
  fetch(buildUrl('/movie/top_rated')).then((r) => r.json());

export const fetchActionMovies = () =>
  fetch(buildUrl('/discover/movie', { with_genres: '28', sort_by: 'popularity.desc' })).then((r) => r.json());

export const fetchMovieVideos = (movieId) =>
  fetch(buildUrl(`/movie/${movieId}/videos`)).then((r) => r.json());

export const searchMovies = (query) =>
  fetch(buildUrl('/search/movie', { query })).then((r) => r.json());

export const fetchMovieDetails = (movieId) =>
  fetch(buildUrl(`/movie/${movieId}`)).then((r) => r.json());

export const fetchRecommendations = (movieId) =>
  fetch(buildUrl(`/movie/${movieId}/recommendations`)).then((r) => r.json());
