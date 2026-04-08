import { useState } from 'react';
import { Check } from 'lucide-react';

const PROFILES = [
  {
    id: 1,
    name: 'Alex',
    color: 'from-blue-500 to-blue-700',
    emoji: '🎬',
    bg: '#1565C0',
  },
  {
    id: 2,
    name: 'Jordan',
    color: 'from-purple-500 to-purple-700',
    emoji: '🎭',
    bg: '#6A1B9A',
  },
  {
    id: 3,
    name: 'Sam',
    color: 'from-emerald-500 to-emerald-700',
    emoji: '🎥',
    bg: '#1B5E20',
  },
  {
    id: 4,
    name: 'Kids',
    color: 'from-orange-400 to-orange-600',
    emoji: '🦁',
    bg: '#E65100',
  },
];

export default function ProfileGate({ onSelectProfile }) {
  const [selectedId, setSelectedId] = useState(null);
  const [animating, setAnimating] = useState(false);

  const handleClick = (profile) => {
    if (animating) return;
    setSelectedId(profile.id);
    setAnimating(true);
    setTimeout(() => {
      onSelectProfile(profile);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-[#141414] flex flex-col items-center justify-center relative overflow-hidden">
      {/* BG ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E50914] opacity-5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#E50914] opacity-5 rounded-full blur-3xl" />
      </div>

      {/* Logo */}
      <div className="mb-12 animate-fade-in">
        <h1 className="text-[#E50914] text-5xl font-black tracking-tighter">
          NETFLIX <span className="text-white text-3xl font-light align-top mt-2 inline-block">AI+</span>
        </h1>
      </div>

      <div className="animate-fade-in" style={{ animationDelay: '0.2s', opacity: 0 }}>
        <h2 className="text-white text-3xl font-semibold text-center mb-2">
          Who&apos;s watching?
        </h2>
        <p className="text-gray-500 text-center text-sm mb-12">
          Select your profile to continue
        </p>
      </div>

      {/* Profile grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-6 px-4 animate-fade-in"
        style={{ animationDelay: '0.4s', opacity: 0 }}
      >
        {PROFILES.map((profile) => (
          <button
            key={profile.id}
            onClick={() => handleClick(profile)}
            className="profile-card flex flex-col items-center gap-3 group"
          >
            <div
              className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-transparent group-hover:border-white transition-all duration-300"
              style={{ background: `linear-gradient(135deg, ${profile.bg}99, ${profile.bg})` }}
            >
              <div className="absolute inset-0 flex items-center justify-center text-6xl">
                {profile.emoji}
              </div>
              {/* Selected overlay */}
              {selectedId === profile.id && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#E50914] flex items-center justify-center">
                    <Check size={24} />
                  </div>
                </div>
              )}
            </div>
            <span className="profile-label text-gray-400 text-sm font-medium transition-colors duration-200">
              {profile.name}
            </span>
          </button>
        ))}
      </div>

      <div
        className="mt-12 animate-fade-in"
        style={{ animationDelay: '0.6s', opacity: 0 }}
      >
        <button className="border border-gray-600 text-gray-400 px-8 py-2 text-sm font-medium hover:text-white hover:border-white transition-all duration-200 tracking-widest uppercase">
          Manage Profiles
        </button>
      </div>
    </div>
  );
}
