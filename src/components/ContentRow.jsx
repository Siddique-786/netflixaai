import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';
import { tmdbImage } from '../api/tmdb';

function MovieCard({ movie, onSelect }) {
  const poster = tmdbImage(movie.poster_path, 'w342');
  const title = movie.title || movie.name || 'Untitled';

  return (
    <button
      className="movie-card relative flex-shrink-0 w-36 md:w-44 rounded-md overflow-hidden group cursor-pointer"
      onClick={() => onSelect(movie)}
      title={title}
    >
      {/* Poster */}
      {poster ? (
        <img
          src={poster}
          alt={title}
          className="w-full aspect-[2/3] object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full aspect-[2/3] bg-[#1a1a1a] flex items-center justify-center">
          <span className="text-gray-600 text-xs text-center px-2">{title}</span>
        </div>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
        <p className="text-white text-xs font-semibold line-clamp-2 mb-1">{title}</p>
        <div className="flex items-center gap-1 mb-2">
          <Star size={10} className="text-yellow-400" fill="currentColor" />
          <span className="text-yellow-400 text-xs">{movie.vote_average?.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center">
            <Play size={12} fill="black" className="text-black" />
          </div>
        </div>
      </div>
    </button>
  );
}

export default function ContentRow({ title, movies = [], onSelectMovie }) {
  const rowRef = useRef(null);

  const scroll = (dir) => {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({ left: dir * 400, behavior: 'smooth' });
  };

  if (!movies.length) {
    return (
      <div className="px-6 md:px-14 py-4">
        <div className="h-5 w-40 shimmer-bg rounded mb-4" />
        <div className="flex gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-36 md:w-44 aspect-[2/3] shimmer-bg rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-14 py-4 group/row">
      <h2 className="text-white text-lg font-semibold mb-3 tracking-wide">{title}</h2>
      <div className="relative">
        {/* Left scroll btn */}
        <button
          onClick={() => scroll(-1)}
          className="scroll-btn absolute left-0 top-0 bottom-0 z-10 w-10 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 rounded-r"
          style={{ left: '-10px' }}
        >
          <ChevronLeft size={24} className="text-white" />
        </button>

        {/* Scrollable row */}
        <div
          ref={rowRef}
          className="flex gap-2 overflow-x-auto hide-scrollbar pb-2"
        >
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} onSelect={onSelectMovie} />
          ))}
        </div>

        {/* Right scroll btn */}
        <button
          onClick={() => scroll(1)}
          className="scroll-btn absolute right-0 top-0 bottom-0 z-10 w-10 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 rounded-l"
          style={{ right: '-10px' }}
        >
          <ChevronRight size={24} className="text-white" />
        </button>
      </div>
    </div>
  );
}
