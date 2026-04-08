import { useState, useEffect } from 'react';
import { Play, Info, VolumeX, Volume2 } from 'lucide-react';
import { tmdbBackdrop } from '../api/tmdb';

export default function HeroBanner({ movie, onPlay, onMoreInfo }) {
  const [muted, setMuted] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (movie) {
      const img = new Image();
      img.src = tmdbBackdrop(movie.backdrop_path);
      img.onload = () => setLoaded(true);
    }
  }, [movie]);

  if (!movie) {
    return (
      <div className="relative w-full h-[70vh] bg-[#0a0a0a] shimmer-bg flex items-end">
        <div className="px-6 md:px-14 pb-24 space-y-4">
          <div className="h-12 w-64 shimmer-bg rounded" />
          <div className="h-4 w-96 shimmer-bg rounded" />
          <div className="h-4 w-80 shimmer-bg rounded" />
          <div className="flex gap-3 mt-4">
            <div className="h-12 w-32 shimmer-bg rounded" />
            <div className="h-12 w-36 shimmer-bg rounded" />
          </div>
        </div>
      </div>
    );
  }

  const backdrop = tmdbBackdrop(movie.backdrop_path);
  const title = movie.title || movie.name || 'Untitled';
  const overview = movie.overview || '';

  return (
    <div className="relative w-full h-[70vh] overflow-hidden">
      {/* Backdrop image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
        style={{
          backgroundImage: backdrop ? `url(${backdrop})` : 'none',
          opacity: loaded ? 1 : 0,
          backgroundColor: '#0d0d0d',
        }}
      />

      {/* Side vignette */}
      <div className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, rgba(20,20,20,0.95) 0%, rgba(20,20,20,0.4) 50%, transparent 100%)'
        }}
      />

      {/* Bottom vignette */}
      <div className="absolute inset-0 hero-vignette" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end px-6 md:px-14 pb-48">
        <div
          className="max-w-xl animate-fade-in"
          style={{ animationDelay: '0.3s', opacity: 0 }}
        >
          {/* Badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[#E50914] text-xs font-bold tracking-widest uppercase">
              #{movie.vote_average?.toFixed(1)} IMDB
            </span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-400 text-xs">
              {movie.release_date?.split('-')[0]}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-white text-4xl md:text-6xl font-black leading-tight mb-4 drop-shadow-2xl">
            {title}
          </h1>

          {/* Overview */}
          <p className="text-gray-200 text-base leading-relaxed mb-6 line-clamp-3 max-w-lg drop-shadow">
            {overview.length > 180 ? overview.slice(0, 180) + '…' : overview}
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-3">
            <button
              className="btn-play shadow-lg"
              onClick={() => onPlay(movie)}
            >
              <Play size={20} fill="black" />
              Play
            </button>
            <button
              className="btn-more shadow-lg"
              onClick={() => onMoreInfo(movie)}
            >
              <Info size={20} />
              More Info
            </button>
          </div>
        </div>
      </div>

      {/* Mute toggle */}
      <button
        className="absolute bottom-24 right-14 w-10 h-10 rounded-full border border-gray-500 flex items-center justify-center text-white hover:border-white transition-all"
        onClick={() => setMuted((m) => !m)}
        title={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
    </div>
  );
}
