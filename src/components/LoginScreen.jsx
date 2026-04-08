import { useState } from 'react';
import { Mail, Lock } from 'lucide-react';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter an email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);
    // Mock auth
    setTimeout(() => {
      localStorage.setItem(
        'netflixai_auth',
        JSON.stringify({ email, isAuthenticated: true, loginAt: Date.now() })
      );
      setLoading(false);
      onLogin({ email });
    }, 900);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: '#141414' }}
    >
      {/* Cinematic dark movie-poster collage background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0.8) 100%), url(https://assets.nflxext.com/ffe/siteui/vlv3/b4c7f092-0488-48b7-854d-ca055a8400f9/d7d65373-353d-4cda-92aa-af429ca53e20/US-en-20231204-popsignuptwoweeks-perspective_alpha_website_large.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.6)'
        }}
      />

      {/* Logo top-left */}
      <div className="absolute top-8 left-10 md:left-16 z-20">
        <h1
          className="font-black tracking-tighter"
          style={{ color: '#E50914', fontSize: '2rem' }}
        >
          NETFLIXAI
        </h1>
      </div>

      {/* Center login card - True Glassmorphism with massive padding */}
      <div
        className="relative z-10 w-full max-w-lg p-16 rounded-xl bg-black/70 backdrop-blur-md border border-white/10"
        style={{
          boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div className="mb-10 text-center">
          <h2 className="text-white text-4xl font-bold">Sign In</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div className="flex flex-col space-y-2">
            <label className="text-gray-300 text-sm font-medium flex items-center gap-2">
              <Mail size={16} /> Email Address
            </label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 rounded-md bg-[#333] text-white text-base placeholder-gray-500 border-none focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-all"
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col space-y-2">
            <label className="text-gray-300 text-sm font-medium flex items-center gap-2">
              <Lock size={16} /> Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-md bg-[#333] text-white text-base placeholder-gray-500 border-none focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-all"
              autoComplete="current-password"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm px-1 text-[#ff6b6b]">
              ⚠ {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 rounded-md bg-[#E50914] hover:bg-[#f40612] text-white font-bold text-lg tracking-wide transition-colors duration-200 mt-8 mb-4 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-gray-500 text-xs z-20">
        © {new Date().getFullYear()} NETFLIXAI. Powered by Groq AI.
      </p>
    </div>
  );
}
