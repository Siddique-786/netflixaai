import { useState, useEffect, useRef } from 'react';
import { Search, Bell, ChevronDown, LogOut, X } from 'lucide-react';
import { searchMovies } from '../api/tmdb';

export default function Navbar({ profile, onSignOut, onSearch, onClearSearch }) {
  const [scrolled, setScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('#profile-dropdown')) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);

    clearTimeout(debounceRef.current);

    if (!q.trim()) {
      onClearSearch();
      return;
    }

    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await searchMovies(q);
        onSearch(data.results || []);
      } catch {
        onSearch([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  };

  const handleOpenSearch = () => {
    setSearchOpen(true);
    setTimeout(() => searchRef.current?.focus(), 50);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchOpen(false);
    onClearSearch();
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-14 py-4 transition-all duration-500"
      style={{
        background: scrolled
          ? 'rgba(20,20,20,0.97)'
          : 'linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 100%)',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        boxShadow: scrolled ? '0 2px 24px rgba(0,0,0,0.5)' : 'none',
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-8">
        <h1 className="text-[#E50914] text-2xl font-black tracking-tighter cursor-pointer select-none">
          NETFLIX <span className="text-white text-sm font-light">AI+</span>
        </h1>
        <div className="hidden md:flex items-center gap-5 text-sm">
          {['Home', 'TV Shows', 'Movies', 'New & Popular', 'My List'].map((item, i) => (
            <button
              key={item}
              className={`transition-colors duration-200 ${
                i === 0 ? 'text-white font-medium' : 'text-gray-300 hover:text-white'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="flex items-center gap-2">
          {searchOpen ? (
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-md"
              style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.3)' }}
            >
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Titles, people, genres"
                className="bg-transparent text-white text-sm focus:outline-none w-44 placeholder-gray-500"
              />
              {searching && (
                <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              )}
              <button onClick={handleClearSearch} className="text-gray-500 hover:text-white transition-colors flex-shrink-0">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button onClick={handleOpenSearch} className="text-white hover:text-gray-300 transition-colors">
              <Search size={20} />
            </button>
          )}
        </div>

        {/* Bell */}
        <button className="text-white hover:text-gray-300 transition-colors relative">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#E50914] rounded-full" />
        </button>

        {/* Profile dropdown */}
        <div id="profile-dropdown" className="relative">
          <button
            className="flex items-center gap-2"
            onClick={() => setShowDropdown((d) => !d)}
          >
            <div
              className="w-8 h-8 rounded text-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${profile?.bg || '#1565C0'}, #0d47a1)` }}
            >
              {profile?.emoji || '🎬'}
            </div>
            <ChevronDown
              size={14}
              className={`text-white transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
            />
          </button>

          {showDropdown && (
            <div
              className="absolute right-0 top-12 rounded-lg py-2 min-w-[180px] shadow-2xl"
              style={{
                background: 'rgba(20,20,20,0.97)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.08)',
                animation: 'fadeIn 0.15s ease-out',
              }}
            >
              <div className="px-4 py-2 border-b border-white/10">
                <p className="text-white text-sm font-medium">{profile?.name}</p>
                <p className="text-gray-400 text-xs">Profile</p>
              </div>
              <button
                onClick={onSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition-colors"
              >
                <LogOut size={14} />
                Sign out of Netflix
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
