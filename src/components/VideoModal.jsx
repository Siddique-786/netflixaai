import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { fetchMovieVideos, fetchTVVideos } from '../api/tmdb';

export default function VideoModal({ movie, onClose }) {
  const [videoKey, setVideoKey] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!movie) return;
    setLoading(true); setError(null); setVideoKey(null);

    // Detect TV shows by presence of `first_air_date` or `name` (no `title`)
    const isTV  = !!movie.first_air_date || (!movie.title && !!movie.name);
    const fetch = isTV ? fetchTVVideos : fetchMovieVideos;

    fetch(movie.id)
      .then(data => {
        const vids = data.results || [];
        const pick =
          vids.find(v => v.type === 'Trailer' && v.site === 'YouTube') ||
          vids.find(v => v.type === 'Teaser'  && v.site === 'YouTube') ||
          vids.find(v => v.site === 'YouTube');
        pick ? setVideoKey(pick.key) : setError('No trailer available for this title.');
      })
      .catch(() => setError('Failed to load video. Check your network.'))
      .finally(() => setLoading(false));
  }, [movie]);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  if (!movie) return null;

  const title = movie.title || movie.name || 'Video';

  return (
    <div
      ref={overlayRef}
      onClick={e => e.target === overlayRef.current && onClose()}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.96)', animationDuration: '0.22s' }}
    >
      <div className="relative w-full max-w-5xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 flex items-center gap-2 text-sm group"
          style={{ color: '#aaa' }}
        >
          <span className="group-hover:underline transition-all">{title}</span>
          <div className="w-9 h-9 rounded-full border border-gray-600 group-hover:border-[#E50914] flex items-center justify-center transition-all">
            <X size={17} />
          </div>
        </button>

        {/* 16:9 container */}
        <div className="relative w-full rounded-xl overflow-hidden bg-black" style={{ paddingTop: '56.25%' }}>
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 border-2 border-[#E50914] border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-500 text-sm">Loading trailer…</p>
            </div>
          )}
          {error && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="text-5xl">🎬</div>
              <p className="text-white text-lg font-bold">{title}</p>
              <p className="text-gray-500 text-sm">{error}</p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2 rounded-md text-white text-sm font-medium transition-colors"
                style={{ background: '#E50914' }}
              >
                Go Back
              </button>
            </div>
          )}
          {videoKey && !loading && (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0&modestbranding=1`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
}
