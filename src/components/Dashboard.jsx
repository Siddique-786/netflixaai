import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './Navbar';
import HeroBanner from './HeroBanner';
import ContentRow from './ContentRow';
import SearchResults from './SearchResults';
import VideoModal from './VideoModal';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { askAI } from '../api/groq';
import { searchMovies, tmdbImage } from '../api/tmdb';
import {
  fetchTrending, fetchTopRated, fetchActionMovies, fetchNowPlaying,
  fetchRecommendations, fetchByGenre,
  fetchTVPopular, fetchTVTopRated, fetchTVTrending, fetchTVAiringToday,
} from '../api/tmdb';

// ── Genre filter bar ────────────────────────────────────────────────
const MOVIE_GENRES = [
  { id: null,  label: '🎬 All'     },
  { id: 28,    label: '💥 Action'  },
  { id: 35,    label: '😄 Comedy'  },
  { id: 27,    label: '👻 Horror'  },
  { id: 878,   label: '🚀 Sci-Fi'  },
  { id: 10749, label: '💕 Romance' },
];

const TV_GENRES = [
  { id: null,  label: '📺 All'      },
  { id: 10759, label: '⚔️ Action'   },
  { id: 35,    label: '😄 Comedy'   },
  { id: 18,    label: '🎭 Drama'    },
  { id: 10765, label: '🧙 Fantasy'  },
  { id: 80,    label: '🔪 Crime'    },
];

// ── Watch history ───────────────────────────────────────────────────
const WH_KEY = 'watchHistory';
const getHistory = () => { try { return JSON.parse(localStorage.getItem(WH_KEY) || '[]'); } catch { return []; } };
const pushHistory = (movie) => {
  const h = getHistory().filter(m => m.id !== movie.id);
  localStorage.setItem(WH_KEY, JSON.stringify([{ id: movie.id, title: movie.title || movie.name }, ...h].slice(0, 30)));
};

// Generic pill button
function GenreBtn({ genre, active, loading: spinning, onClick }) {
  return (
    <button
      onClick={() => onClick(genre)}
      style={{
        padding: '7px 18px', borderRadius: 24, fontSize: 13,
        fontWeight: active ? 700 : 500, cursor: 'pointer',
        transition: 'all .2s',
        border: active ? '2px solid #E50914' : '2px solid rgba(255,255,255,0.14)',
        background: active ? '#E50914' : 'rgba(255,255,255,0.07)',
        color: '#fff',
        transform: active ? 'scale(1.05)' : 'scale(1)',
        boxShadow: active ? '0 4px 18px rgba(229,9,20,0.38)' : 'none',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
    >
      {spinning ? '⏳' : genre.label}
    </button>
  );
}

// ── Skeleton card for premium loading ──────────────────────────────
function SkeletonCard({ delay = 0 }) {
  return (
    <div
      className="flex-shrink-0 w-36 md:w-44 bg-[#222] animate-pulse rounded-md aspect-[2/3]"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}

// ── AI Movie Card with staggered fade-in ──────────────────────────
function AIMovieCard({ movie, index, onSelect }) {
  const poster = tmdbImage(movie.poster_path, 'w342');
  const title = movie.title || movie.name || 'Untitled';

  return (
    <button
      className="movie-card animate-fade-in-up relative flex-shrink-0 w-36 md:w-44 rounded-md overflow-hidden group cursor-pointer"
      style={{ animationDelay: `${index * 120}ms` }}
      onClick={() => onSelect(movie)}
      title={title}
    >
      {poster ? (
        <img src={poster} alt={title} className="w-full aspect-[2/3] object-cover" loading="lazy" />
      ) : (
        <div className="w-full aspect-[2/3] bg-[#1a1a1a] flex items-center justify-center">
          <span className="text-gray-600 text-xs text-center px-2">{title}</span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
        <p className="text-white text-xs font-semibold line-clamp-2 mb-1">{title}</p>
        {movie.vote_average && (
          <div className="flex items-center gap-1 mb-1">
            <span className="text-yellow-400 text-xs">⭐ {movie.vote_average?.toFixed(1)}</span>
          </div>
        )}
      </div>
    </button>
  );
}


export default function Dashboard({ profile, onSignOut }) {
  const [category, setCategory]         = useState('home');  // home | movies | tv | new | list

  // Movie rows
  const [trending, setTrending]         = useState([]);
  const [topRated, setTopRated]         = useState([]);
  const [action,   setAction]           = useState([]);
  const [nowPlaying, setNowPlaying]     = useState([]);
  const [recommended, setRecommended]   = useState([]);

  // TV rows
  const [tvPopular,   setTvPopular]     = useState([]);
  const [tvTopRated,  setTvTopRated]    = useState([]);
  const [tvTrending,  setTvTrending]    = useState([]);
  const [tvAiring,    setTvAiring]      = useState([]);

  // Genre filter
  const [activeGenre, setActiveGenre]   = useState(null);
  const [genreMovies, setGenreMovies]   = useState([]);
  const [genreLoading, setGenreLoading] = useState(false);

  const [heroMovie,   setHeroMovie]     = useState(null);
  const [playMovie,   setPlayMovie]     = useState(null);
  const [searchRes,   setSearchRes]     = useState(null);

  // ── AI Suggestions state ─────────────────────────────────────────
  const [aiInput,   setAiInput]   = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [aiMovies,  setAiMovies]  = useState([]);
  const aiResultsRef = useRef(null);

  // ── Load movie rows ───────────────────────────────────────────────
  useEffect(() => {
    Promise.all([fetchTrending(), fetchTopRated(), fetchActionMovies(), fetchNowPlaying()])
      .then(([tr, tp, ac, np]) => {
        const t = tr.results || [];
        setTrending(t); setTopRated(tp.results || []); setAction(ac.results || []); setNowPlaying(np.results || []);
        const hero = t.find(m => m.backdrop_path && m.vote_average > 7) || t[0];
        setHeroMovie(hero || null);
      })
      .catch(console.error);
  }, []);

  // ── Load TV rows ──────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([fetchTVPopular(), fetchTVTopRated(), fetchTVTrending(), fetchTVAiringToday()])
      .then(([pop, top, tr, air]) => {
        setTvPopular(pop.results || []); setTvTopRated(top.results || []);
        setTvTrending(tr.results || []); setTvAiring(air.results || []);
      })
      .catch(console.error);
  }, []);

  // ── Load Suggested For You ────────────────────────────────────────
  useEffect(() => {
    const h = getHistory();
    if (h.length > 0) {
      fetchRecommendations(h[0].id)
        .then(d => setRecommended(d.results || []))
        .catch(() => {});
    }
  }, []);

  // ── Genre filter handler ──────────────────────────────────────────
  const handleGenre = useCallback(async (genre) => {
    setActiveGenre(genre.id);
    setSearchRes(null);
    if (genre.id === null) { setGenreMovies([]); return; }
    setGenreLoading(true);
    try {
      const d = await fetchByGenre(genre.id);
      setGenreMovies(d.results || []);
    } catch (e) { console.error(e); setGenreMovies([]); }
    finally { setGenreLoading(false); }
  }, []);

  // ── Play handler with watch history ──────────────────────────────
  const handlePlay = useCallback((movie) => {
    pushHistory(movie);
    // Refresh recommended based on latest watch
    fetchRecommendations(movie.id)
      .then(d => { if ((d.results || []).length > 0) setRecommended(d.results); })
      .catch(() => {});
    setPlayMovie(movie);
  }, []);

  // ── AI Suggestions handler (DeepSeek) ────────────────────────────
  const handleAiSubmit = async (e) => {
    e?.preventDefault();
    const prompt = aiInput.trim();
    if (!prompt || aiLoading) return;

    setAiLoading(true);
    setAiMovies([]);
    setAiMessage('');

    // Smooth scroll to the results area
    setTimeout(() => {
      aiResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);

    try {
      const res = await askAI(prompt);

      // If DeepSeek returned an error, display it raw
      if (res.error) {
        setAiMessage(res.error);
        setAiLoading(false);
        return;
      }

      setAiMessage(`Found ${res.titles.length} picks for "${prompt}"`);

      // Resolve each title to a real TMDB movie object
      const moviePromises = res.titles.map(async (title) => {
        try {
          const data = await searchMovies(title);
          return data.results?.[0] || null;
        } catch {
          return null;
        }
      });

      const movies = (await Promise.all(moviePromises)).filter(Boolean);
      setAiMovies(movies);
    } catch (err) {
      console.error('FULL GROQ ERROR:', err);
      setAiMessage("SYSTEM ERROR: " + (err.message || JSON.stringify(err)));
    } finally {
      setAiLoading(false);
    }
  };

  const isSearching = searchRes !== null;
  const isTV        = category === 'tv';
  const genreList   = isTV ? TV_GENRES : MOVIE_GENRES;
  const genreLabel  = genreList.find(g => g.id === activeGenre)?.label ?? '';

  // Hero for TV uses tvTrending
  const tvHero = tvTrending.find(m => m.backdrop_path) || tvTrending[0];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#141414' }}>
      <Navbar
        profile={profile}
        onSignOut={onSignOut}
        onSearch={r => setSearchRes(r)}
        onClearSearch={() => setSearchRes(null)}
        activeCategory={category}
        onCategoryChange={c => { setCategory(c); setActiveGenre(null); setGenreMovies([]); setSearchRes(null); }}
      />

      {isSearching ? (
        <div className="pt-20">
          <SearchResults results={searchRes} onSelectMovie={handlePlay} />
        </div>
      ) : (
        <>
          {/* Hero */}
          <HeroBanner
            movie={isTV ? tvHero : heroMovie}
            onPlay={handlePlay}
            onMoreInfo={handlePlay}
          />

          {/* ── Inline AI Suggestions Section ── */}
          <div
            className="relative z-10 px-6 md:px-14 flex justify-center mt-16 mb-8"
          >
            <div
              className="w-full max-w-5xl bg-black/80 backdrop-blur-lg rounded-2xl p-8 md:p-12 mx-auto ai-section-glow"
              style={{
                border: '1px solid rgba(229,9,20,0.15)',
              }}
            >
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-white text-3xl font-bold tracking-tight mb-2 flex items-center justify-center gap-2">
                  <Sparkles size={24} color="#E50914" />
                  ✨ AI Suggestions
                </h2>
                <p className="text-gray-400 text-sm">Tell us your mood, and our Llama-powered AI will curate your perfect binge.</p>
              </div>

              {/* Input */}
              <form onSubmit={handleAiSubmit} className="flex gap-4 items-center justify-center w-full max-w-3xl mx-auto">
                <input
                  type="text"
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  placeholder="Tell me what you're in the mood for..."
                  className="w-full px-6 py-4 rounded-full text-white text-lg placeholder-gray-500 bg-[#333] border-none focus:outline-none focus:ring-2 focus:ring-[#E50914] shadow-[0_0_20px_rgba(229,9,20,0.1)] transition-all duration-300"
                />
                <button
                  type="submit"
                  disabled={!aiInput.trim() || aiLoading}
                  className="px-8 py-4 rounded-full text-white text-lg font-semibold flex items-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed group shrink-0"
                  style={{
                    background: aiInput.trim() && !aiLoading ? '#E50914' : 'rgba(229,9,20,0.3)',
                    boxShadow: aiInput.trim() && !aiLoading ? '0 4px 20px rgba(229,9,20,0.4)' : 'none',
                  }}
                >
                  {aiLoading ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} className="group-hover:animate-pulse" />}
                  {aiLoading ? 'Thinking…' : 'Ask AI'}
                </button>
              </form>

              {/* Results area */}
              <div ref={aiResultsRef}>
                {/* AI Message */}
                {aiMessage && !aiLoading && (
                  <div className="mt-5 animate-fade-in">
                    <p className="text-gray-300 text-sm leading-relaxed"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        borderRadius: 12,
                        padding: '12px 16px',
                        borderLeft: '3px solid #E50914',
                      }}
                    >
                      {aiMessage}
                    </p>
                  </div>
                )}

                {/* Loading Skeletons */}
                {aiLoading && (
                  <div className="mt-6 flex gap-3 overflow-x-auto hide-scrollbar pb-2">
                    {[0, 1, 2].map(i => (
                      <SkeletonCard key={i} delay={i * 100} />
                    ))}
                  </div>
                )}

                {/* AI Movie Results with staggered animation */}
                {!aiLoading && aiMovies.length > 0 && (
                  <div className="mt-5">
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-3">AI Picks for you</p>
                    <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
                      {aiMovies.map((movie, i) => (
                        <AIMovieCard key={movie.id} movie={movie} index={i} onSelect={handlePlay} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Genre / Category Filter Bar ── */}
          <div className="relative z-10 px-6 md:px-14 py-12">
            <h2 className="text-white text-2xl font-bold mb-6 tracking-tight">
              {isTV ? '📺 What do you want to watch?' : '🎬 What do you want to watch?'}
            </h2>
            <div className="flex items-center gap-4 flex-wrap">
              {genreList.map(g => (
                <GenreBtn
                  key={g.id ?? 'all'}
                  genre={g}
                  active={activeGenre === g.id}
                  loading={genreLoading && activeGenre === g.id}
                  onClick={handleGenre}
                />
              ))}
              {genreLoading && (
                <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: '#E50914' }} />
              )}
            </div>
          </div>

          {/* ── Content rows ── */}
          <div className="pb-24 space-y-8 mt-8">
            {/* Genre filtered row */}
            {activeGenre !== null && genreMovies.length > 0 && (
              <ContentRow title={`${genreLabel} Picks`} movies={genreMovies} onSelectMovie={handlePlay} />
            )}

            {/* Suggested For You — based on watch history */}
            {recommended.length > 0 && (
              <div className="mt-12 mb-6">
                <ContentRow title="✨ Suggested For You" movies={recommended} onSelectMovie={handlePlay} />
              </div>
            )}

            {/* ── Movie rows (show on Home + Movies) ── */}
            {(category === 'home' || category === 'movies') && (
              <>
                <ContentRow title="🔥 Trending Now"   movies={trending}    onSelectMovie={handlePlay} />
                <ContentRow title="⭐ Top Rated"       movies={topRated}    onSelectMovie={handlePlay} />
                <ContentRow title="💥 Action Movies"   movies={action}      onSelectMovie={handlePlay} />
                <ContentRow title="🎬 Now Playing"     movies={nowPlaying}  onSelectMovie={handlePlay} />
              </>
            )}

            {/* ── TV rows (show on Home + TV Shows) ── */}
            {(category === 'home' || category === 'tv') && (
              <>
                <ContentRow title="📺 Popular Shows"   movies={tvPopular}   onSelectMovie={handlePlay} />
                <ContentRow title="🔥 Trending TV"     movies={tvTrending}  onSelectMovie={handlePlay} />
                <ContentRow title="⭐ Top Rated Shows"  movies={tvTopRated}  onSelectMovie={handlePlay} />
                <ContentRow title="📡 Airing Today"    movies={tvAiring}    onSelectMovie={handlePlay} />
              </>
            )}
          </div>

          {/* Footer */}
          <footer className="px-14 py-10" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="font-black text-lg mb-3" style={{ color: '#E50914' }}>NETFLIXAI</p>
            <div className="flex flex-wrap gap-5 text-xs mb-3" style={{ color: '#555' }}>
              {['Help Center','Terms of Use','Privacy','Contact Us'].map(l => (
                <button key={l} className="hover:text-gray-400 transition-colors">{l}</button>
              ))}
            </div>
            <p className="text-xs" style={{ color: '#2d2d2d' }}>
              © {new Date().getFullYear()} NETFLIXAI. Powered by TMDB.
            </p>
          </footer>
        </>
      )}

      {/* Video Modal — works for both Movies and TV */}
      {playMovie && (
        <VideoModal movie={playMovie} onClose={() => setPlayMovie(null)} />
      )}
    </div>
  );
}
