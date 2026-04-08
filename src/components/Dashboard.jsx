import { useState, useEffect, useCallback } from 'react';
import Navbar from './Navbar';
import HeroBanner from './HeroBanner';
import ContentRow from './ContentRow';
import SearchResults from './SearchResults';
import VideoModal from './VideoModal';
import AIAssistant from './AIAssistant';
import {
  fetchTrending,
  fetchTopRated,
  fetchActionMovies,
  fetchRecommendations,
} from '../api/tmdb';

const WATCH_HISTORY_KEY = 'netflix_ai_watch_history';

const getWatchHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(WATCH_HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
};

const addToWatchHistory = (movie) => {
  const history = getWatchHistory();
  const filtered = history.filter((m) => m.id !== movie.id);
  const updated = [{ id: movie.id, title: movie.title || movie.name }, ...filtered].slice(0, 20);
  localStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(updated));
};

export default function Dashboard({ profile, onSignOut }) {
  const [heroMovie, setHeroMovie] = useState(null);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [action, setAction] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [playingMovie, setPlayingMovie] = useState(null);
  const [searchResults, setSearchResults] = useState(null); // null = not searching

  // Load all rows on mount
  useEffect(() => {
    Promise.all([fetchTrending(), fetchTopRated(), fetchActionMovies()])
      .then(([trendingData, topRatedData, actionData]) => {
        const trendingMovies = trendingData.results || [];
        setTrending(trendingMovies);
        setTopRated(topRatedData.results || []);
        setAction(actionData.results || []);

        const hero =
          trendingMovies.find((m) => m.backdrop_path && m.vote_average > 7) ||
          trendingMovies[0];
        setHeroMovie(hero || null);
      })
      .catch((err) => console.error('TMDB fetch error:', err));
  }, []);

  // Load "Suggested For You" from watch history
  useEffect(() => {
    const history = getWatchHistory();
    if (history.length > 0) {
      const lastMovieId = history[0].id;
      fetchRecommendations(lastMovieId)
        .then((data) => setRecommended(data.results || []))
        .catch(() => setRecommended([]));
    }
  }, []);

  const handlePlay = useCallback((movie) => {
    addToWatchHistory(movie);
    setPlayingMovie(movie);
  }, []);

  const handleMoreInfo = useCallback((movie) => {
    handlePlay(movie);
  }, [handlePlay]);

  const handleSearch = useCallback((results) => {
    setSearchResults(results);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchResults(null);
  }, []);

  const isSearching = searchResults !== null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#141414' }}>
      <Navbar
        profile={profile}
        onSignOut={onSignOut}
        onSearch={handleSearch}
        onClearSearch={handleClearSearch}
      />

      {isSearching ? (
        /* ── Search Results Grid ── */
        <div className="pt-20">
          <SearchResults results={searchResults} onSelectMovie={handlePlay} />
        </div>
      ) : (
        /* ── Normal Dashboard ── */
        <>
          <HeroBanner
            movie={heroMovie}
            onPlay={handlePlay}
            onMoreInfo={handleMoreInfo}
          />

          <div className="relative z-10 -mt-16 pb-20">
            {/* Suggested For You (only if watch history exists) */}
            {recommended.length > 0 && (
              <ContentRow
                title="✨ Suggested For You"
                movies={recommended}
                onSelectMovie={handlePlay}
              />
            )}

            <ContentRow
              title="🔥 Trending Now"
              movies={trending}
              onSelectMovie={handlePlay}
            />
            <ContentRow
              title="⭐ Top Rated"
              movies={topRated}
              onSelectMovie={handlePlay}
            />
            <ContentRow
              title="💥 Action Movies"
              movies={action}
              onSelectMovie={handlePlay}
            />
          </div>

          {/* Footer */}
          <footer className="px-14 py-10" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-[#E50914] font-black text-lg tracking-tighter mb-3">NETFLIX AI+</p>
            <div className="flex flex-wrap gap-6 text-gray-600 text-xs mb-4">
              {['Audio Description', 'Help Center', 'Gift Cards', 'Media Center', 'Investor Relations',
                'Jobs', 'Terms of Use', 'Privacy', 'Legal Notices', 'Contact Us'].map((link) => (
                <button key={link} className="hover:text-gray-400 transition-colors">{link}</button>
              ))}
            </div>
            <p className="text-gray-700 text-xs">
              © {new Date().getFullYear()} Netflix AI+. Built with TMDB & Google Gemini.
            </p>
          </footer>
        </>
      )}

      {/* Video Modal */}
      {playingMovie && (
        <VideoModal movie={playingMovie} onClose={() => setPlayingMovie(null)} />
      )}

      {/* AI Assistant FAB — always on top */}
      <AIAssistant onPlayMovie={handlePlay} />
    </div>
  );
}
