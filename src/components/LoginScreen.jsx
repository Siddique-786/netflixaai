import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Sparkles } from 'lucide-react';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState('');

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
    // Mock auth — accept anything
    setTimeout(() => {
      localStorage.setItem(
        'netflix_ai_auth',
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
      {/* Background ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]"
          style={{
            background: 'radial-gradient(ellipse, rgba(229,9,20,0.08) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Logo top-left */}
      <div className="absolute top-8 left-10 md:left-16">
        <h1
          className="font-black tracking-tighter"
          style={{ color: '#E50914', fontSize: '2rem' }}
        >
          NETFLIX <span style={{ color: '#fff', fontSize: '1rem', fontWeight: 300 }}>AI+</span>
        </h1>
      </div>

      {/* Card */}
      <div
        className="relative w-full max-w-md px-8 py-10 rounded-2xl"
        style={{
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-white text-3xl font-bold mb-1">Sign In</h2>
          <p className="text-gray-500 text-sm flex items-center gap-2">
            <Sparkles size={14} style={{ color: '#E50914' }} />
            Powered by AI movie discovery
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <div
              className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: focused === 'email' ? '#E50914' : '#555' }}
            >
              <Mail size={18} />
            </div>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused('')}
              className="w-full pl-12 pr-4 py-4 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: `1px solid ${focused === 'email' ? '#E50914' : 'rgba(255,255,255,0.1)'}`,
              }}
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <div
              className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: focused === 'password' ? '#E50914' : '#555' }}
            >
              <Lock size={18} />
            </div>
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused('')}
              className="w-full pl-12 pr-12 py-4 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: `1px solid ${focused === 'password' ? '#E50914' : 'rgba(255,255,255,0.1)'}`,
              }}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm px-1" style={{ color: '#ff6b6b' }}>
              ⚠ {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-bold text-sm tracking-wide transition-all duration-200 mt-2 flex items-center justify-center gap-2"
            style={{
              background: loading ? 'rgba(229,9,20,0.5)' : '#E50914',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(229,9,20,0.4)',
            }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <span className="text-gray-600 text-xs">OR</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
        </div>

        {/* Demo hint */}
        <button
          type="button"
          onClick={() => {
            setEmail('demo@netflixai.com');
            setPassword('demo1234');
          }}
          className="w-full py-3 rounded-xl text-sm font-medium transition-all duration-200"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#aaa',
          }}
        >
          Use Demo Account
        </button>

        <p className="text-gray-700 text-xs text-center mt-6">
          New to Netflix AI+?{' '}
          <button
            className="hover:underline transition-colors"
            style={{ color: '#E50914' }}
            onClick={() => {
              setEmail('demo@netflixai.com');
              setPassword('demo1234');
            }}
          >
            Sign up now
          </button>
        </p>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-gray-700 text-xs">
        © {new Date().getFullYear()} Netflix AI+. Demo only.
      </p>
    </div>
  );
}
