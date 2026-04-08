import { useState, useEffect, useRef } from 'react';
import { Search, Bell, ChevronDown, LogOut, X, Film, Tv } from 'lucide-react';
import { searchMovies, searchTV } from '../api/tmdb';

const NOTIFICATIONS = [
  { id: 1, icon: '🎬', title: 'New Arrival', body: 'Avatar: Fire and Ash is now streaming', time: '2h ago' },
  { id: 2, icon: '⭐', title: 'Top Pick For You', body: 'Interstellar is trending in your region', time: '5h ago' },
  { id: 3, icon: '🤖', title: 'NETFLIXAI Ready', body: 'Ask the AI for personalised picks', time: '1d ago' },
];

export default function Navbar({ profile, onSignOut, onSearch, onClearSearch, activeCategory, onCategoryChange }) {
  const [scrolled, setScrolled]       = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showBell, setShowBell]       = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [query, setQuery]             = useState('');
  const [searching, setSearching]     = useState(false);
  const debounce  = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('#nb-profile')) setShowProfile(false);
      if (!e.target.closest('#nb-bell'))    setShowBell(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleQueryChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    clearTimeout(debounce.current);

    if (!q.trim()) { onClearSearch(); return; }

    setSearching(true);
    debounce.current = setTimeout(async () => {
      try {
        // Search movies or TV depending on active category
        const fetcher = activeCategory === 'tv' ? searchTV : searchMovies;
        const data = await fetcher(q);
        onSearch(data.results || []);
      } catch {
        onSearch([]);
      } finally {
        setSearching(false);
      }
    }, 380);
  };

  const clearSearch = () => {
    setQuery('');
    setSearchOpen(false);
    onClearSearch();
  };

  const NAV_ITEMS = [
    { label: 'Home',           key: 'home' },
    { label: 'TV Shows',       key: 'tv',    icon: <Tv size={13} /> },
    { label: 'Movies',         key: 'movies',icon: <Film size={13} /> },
    { label: 'New & Popular',  key: 'new' },
    { label: 'My List',        key: 'list' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-14 py-3.5 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(20,20,20,0.97)' : 'linear-gradient(to bottom,rgba(0,0,0,0.75)0%,transparent 100%)',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        boxShadow: scrolled ? '0 2px 24px rgba(0,0,0,0.5)' : 'none',
      }}
    >
      {/* ── Left: Logo + nav links ── */}
      <div className="flex items-center gap-7">
        <div className="flex items-center gap-2 cursor-pointer select-none">
          <span style={{ color: '#E50914', fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1, textShadow: '0 2px 12px rgba(229,9,20,0.5)' }}>NETFLIXAI</span>
        </div>

        <div className="hidden md:flex items-center gap-4 text-sm">
          {NAV_ITEMS.map(({ label, key, icon }) => {
            const isActive = activeCategory === key || (key === 'home' && activeCategory === 'home');
            return (
              <button
                key={key}
                onClick={() => onCategoryChange(key)}
                className="flex items-center gap-1 transition-colors duration-200"
                style={{ color: isActive ? '#fff' : '#aaa', fontWeight: isActive ? 600 : 400 }}
                onMouseEnter={e => !isActive && (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => !isActive && (e.currentTarget.style.color = '#aaa')}
              >
                {icon}
                {label}
                {isActive && (
                  <span style={{ display: 'block', width: 4, height: 4, borderRadius: '50%', background: '#E50914', marginLeft: 2, marginTop: 1 }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Right: Search + Bell + Profile ── */}
      <div className="flex items-center gap-4">

        {/* Search */}
        {searchOpen ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md" style={{ background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(255,255,255,0.28)' }}>
            <Search size={15} color="#888" />
            <input
              ref={searchRef}
              value={query}
              onChange={handleQueryChange}
              placeholder={activeCategory === 'tv' ? 'Search TV shows…' : 'Search titles…'}
              autoFocus
              className="bg-transparent text-white text-sm focus:outline-none w-44 placeholder-gray-600"
            />
            {searching && <div className="w-3 h-3 border border-gray-500 border-t-transparent rounded-full animate-spin" />}
            <button onClick={clearSearch} className="text-gray-600 hover:text-white transition-colors"><X size={14} /></button>
          </div>
        ) : (
          <button onClick={() => setSearchOpen(true)} className="text-white hover:text-gray-300 transition-colors">
            <Search size={20} />
          </button>
        )}

        {/* ── Bell with dropdown ── */}
        <div id="nb-bell" className="relative">
          <button
            onClick={() => { setShowBell(b => !b); setShowProfile(false); }}
            className="relative text-white hover:text-gray-300 transition-colors"
          >
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#E50914] rounded-full" />
          </button>

          {showBell && (
            <div
              className="absolute right-0 top-11 rounded-xl py-2 shadow-2xl"
              style={{ width: 300, background: 'rgba(18,18,18,0.98)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <p className="text-white text-xs font-bold px-4 pb-2 border-b border-white/10 tracking-wider uppercase">Notifications</p>
              {NOTIFICATIONS.map(n => (
                <div key={n.id} className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors">
                  <span className="text-2xl flex-shrink-0">{n.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold">{n.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5 leading-snug">{n.body}</p>
                    <p className="text-gray-600 text-xs mt-1">{n.time}</p>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-[#E50914] flex-shrink-0 mt-1.5" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Profile dropdown ── */}
        <div id="nb-profile" className="relative">
          <button onClick={() => { setShowProfile(p => !p); setShowBell(false); }} className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded text-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${profile?.bg || '#1565C0'}, #0d47a1)` }}
            >
              {profile?.emoji || '🎬'}
            </div>
            <ChevronDown size={13} className={`text-white transition-transform duration-200 ${showProfile ? 'rotate-180' : ''}`} />
          </button>

          {showProfile && (
            <div
              className="absolute right-0 top-12 rounded-xl py-2 shadow-2xl min-w-[190px]"
              style={{ background: 'rgba(18,18,18,0.98)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/10">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${profile?.bg || '#1565C0'}, #0d47a1)` }}>
                  {profile?.emoji || '🎬'}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{profile?.name || 'Guest'}</p>
                  <p className="text-gray-500 text-xs">View profile</p>
                </div>
              </div>
              <button
                onClick={onSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
