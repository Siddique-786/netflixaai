import { Play, Star } from 'lucide-react';
import { tmdbImage } from '../api/tmdb';

export default function SearchResults({ results, onSelectMovie }) {
  if (!results.length) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-white text-xl font-semibold mb-2">No results found</h3>
        <p className="text-gray-500 text-sm">Try a different title, actor, or genre</p>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-14 py-8">
      <p className="text-gray-400 text-sm mb-5">
        Found <span className="text-white font-semibold">{results.length}</span> results
      </p>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
        {results.map((movie) => {
          const poster = tmdbImage(movie.poster_path, 'w342');
          const title = movie.title || movie.name || 'Untitled';
          return (
            <button
              key={movie.id}
              className="movie-card relative rounded-md overflow-hidden group text-left"
              onClick={() => onSelectMovie(movie)}
              title={title}
            >
              {poster ? (
                <img
                  src={poster}
                  alt={title}
                  className="w-full aspect-[2/3] object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  className="w-full aspect-[2/3] flex items-center justify-center p-2"
                  style={{ background: '#1a1a1a' }}
                >
                  <span className="text-gray-600 text-xs text-center">{title}</span>
                </div>
              )}
              {/* Hover overlay */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 60%)' }}
              >
                <p className="text-white text-xs font-semibold line-clamp-2 mb-1">{title}</p>
                <div className="flex items-center gap-1">
                  <Star size={10} className="text-yellow-400" fill="currentColor" />
                  <span className="text-yellow-400 text-xs">{movie.vote_average?.toFixed(1)}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                    <Play size={10} fill="black" className="text-black" />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
