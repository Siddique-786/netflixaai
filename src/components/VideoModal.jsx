import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { fetchMovieVideos } from '../api/tmdb';
import { useState } from 'react';

export default function VideoModal({ movie, onClose }) {
  const [videoKey, setVideoKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!movie) return;

    setLoading(true);
    setError(null);
    setVideoKey(null);

    fetchMovieVideos(movie.id)
      .then((data) => {
        const videos = data.results || [];
        // Prefer official trailer, then teaser, then any YouTube video
        const trailer =
          videos.find((v) => v.type === 'Trailer' && v.site === 'YouTube') ||
          videos.find((v) => v.type === 'Teaser' && v.site === 'YouTube') ||
          videos.find((v) => v.site === 'YouTube');

        if (trailer) {
          setVideoKey(trailer.key);
        } else {
          setError('No trailer available for this title.');
        }
      })
      .catch(() => setError('Failed to load video. Please try again.'))
      .finally(() => setLoading(false));
  }, [movie]);

  // Close on backdrop click
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!movie) return null;

  const title = movie.title || movie.name || 'Video';

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 animate-fade-in"
      onClick={handleOverlayClick}
      style={{ animationDuration: '0.25s' }}
    >
      <div className="relative w-full max-w-5xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-[#E50914] transition-colors flex items-center gap-2 text-sm group z-10"
        >
          <span className="group-hover:underline">{title}</span>
          <div className="w-9 h-9 rounded-full border border-gray-600 group-hover:border-[#E50914] flex items-center justify-center transition-all">
            <X size={18} />
          </div>
        </button>

        {/* Video container */}
        <div className="relative w-full rounded-xl overflow-hidden shadow-2xl bg-black" style={{ paddingTop: '56.25%' }}>
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 border-2 border-[#E50914] border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400 text-sm">Loading trailer…</p>
            </div>
          )}

          {error && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="text-4xl">🎬</div>
              <p className="text-white text-lg font-semibold">{title}</p>
              <p className="text-gray-400 text-sm">{error}</p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2 bg-[#E50914] rounded-md text-white text-sm font-medium hover:bg-[#f40612] transition-colors"
              >
                Go Back
              </button>
            </div>
          )}

          {videoKey && !loading && (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=0&controls=1&rel=0&modestbranding=1`}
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
