import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Play, Film, AlertCircle } from 'lucide-react';
import { askGemini } from '../api/gemini';
import { searchMovies, tmdbImage } from '../api/tmdb';

const HAS_GEMINI_KEY =
  import.meta.env.VITE_GEMINI_API_KEY &&
  import.meta.env.VITE_GEMINI_API_KEY !== 'your_gemini_api_key_here';

const SUGGESTIONS = [
  "I'm stressed, show me a comedy 😄",
  "Best sci-fi from the 2010s 🚀",
  "Romantic movie for date night 💕",
  "Mind-bending thriller 🔪",
];

/* ── Typing indicator ── */
function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '12px 16px' }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="typing-dot"
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#888',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ── Single recommendation card ── */
function RecCard({ rec, onPlay }) {
  const [poster, setPoster] = useState(null);
  const [movieData, setMovieData] = useState(null);

  useEffect(() => {
    searchMovies(rec.title)
      .then((d) => {
        const m = d.results?.[0];
        if (m) {
          setMovieData(m);
          if (m.poster_path) setPoster(tmdbImage(m.poster_path, 'w185'));
        }
      })
      .catch(() => {});
  }, [rec.title]);

  return (
    <button
      onClick={() => movieData && onPlay(movieData)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '10px',
        padding: '10px 12px',
        cursor: movieData ? 'pointer' : 'default',
        transition: 'background 0.2s',
        textAlign: 'left',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
    >
      {/* Poster */}
      <div style={{ width: '40px', height: '56px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {poster ? (
          <img src={poster} alt={rec.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Film size={16} color="#444" />
        )}
      </div>
      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ color: '#fff', fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.title}</p>
        {rec.year && <p style={{ color: '#666', fontSize: '11px' }}>{rec.year}</p>}
        {rec.reason && <p style={{ color: '#888', fontSize: '11px', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.reason}</p>}
      </div>
      {/* Play */}
      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Play size={12} color="#fff" fill="#fff" />
      </div>
    </button>
  );
}

/* ── No API Key banner ── */
function NoKeyBanner() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', textAlign: 'center' }}>
      <AlertCircle size={40} color="#E50914" style={{ marginBottom: '16px' }} />
      <h4 style={{ color: '#fff', fontWeight: 700, fontSize: '15px', marginBottom: '8px' }}>Gemini API Key Missing</h4>
      <p style={{ color: '#888', fontSize: '13px', lineHeight: 1.6 }}>
        Add your key to <code style={{ color: '#E50914', background: 'rgba(229,9,20,0.1)', padding: '2px 6px', borderRadius: '4px' }}>.env</code>:
      </p>
      <code style={{ display: 'block', marginTop: '12px', color: '#aaa', fontSize: '12px', background: '#1a1a1a', padding: '10px 16px', borderRadius: '8px', lineHeight: 1.8 }}>
        VITE_GEMINI_API_KEY=your_key
      </code>
      <p style={{ color: '#555', fontSize: '11px', marginTop: '12px' }}>
        Get a free key at{' '}
        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: '#E50914' }}>
          aistudio.google.com
        </a>
      </p>
    </div>
  );
}

/* ── Main component ── */
export default function AIAssistant({ onPlayMovie }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! 👋 I'm **Netflix AI+**. Tell me your mood and I'll find the perfect movie for you!",
      recommendations: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages((p) => [...p, { role: 'user', content: msg, recommendations: [] }]);
    setLoading(true);

    try {
      const res = await askGemini(msg, history);
      setMessages((p) => [...p, { role: 'assistant', content: res.message, recommendations: res.recommendations || [] }]);
      setHistory((p) => [...p, { role: 'user', content: msg }, { role: 'model', content: res.message }]);
    } catch {
      setMessages((p) => [...p, {
        role: 'assistant',
        content: '⚠️ Could not reach Gemini. Check your API key and try again.',
        recommendations: [],
      }]);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = (text) =>
    text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
      i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{part}</strong> : part
    );

  return (
    <>
      {/* ── FAB ── */}
      <button
        onClick={() => setOpen((o) => !o)}
        title="AI Movie Assistant"
        style={{
          position: 'fixed',
          bottom: '32px',
          right: '32px',
          zIndex: 9999,
          width: '58px',
          height: '58px',
          borderRadius: '50%',
          background: '#E50914',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 24px rgba(229,9,20,0.6), 0 0 0 0 rgba(229,9,20,0.4)',
          animation: 'pulse-red 2s infinite',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.12)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      >
        {open
          ? <X size={22} color="#fff" />
          : <Sparkles size={22} color="#fff" />
        }
      </button>

      {/* ── Chat window ── */}
      {open && (
        <div
          style={{
            position: 'fixed',
            bottom: '102px',
            right: '32px',
            zIndex: 9999,
            width: '380px',
            maxHeight: '600px',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: '20px',
            overflow: 'hidden',
            background: 'rgba(16,16,16,0.97)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(229,9,20,0.2)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
            animation: 'slideInRight 0.25s ease-out',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(229,9,20,0.08)' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#E50914', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={16} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>Netflix AI+</p>
              <p style={{ color: '#666', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: HAS_GEMINI_KEY ? '#4ade80' : '#f87171' }} />
                {HAS_GEMINI_KEY ? 'Powered by Gemini' : 'API key required'}
              </p>
            </div>
            <button onClick={() => setOpen(false)} style={{ color: '#555', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          {!HAS_GEMINI_KEY ? (
            <NoKeyBanner />
          ) : (
            <>
              {/* Messages */}
              <div
                className="chat-scroll"
                style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '420px' }}
              >
                {messages.map((msg, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    {msg.role === 'assistant' ? (
                      <div style={{ maxWidth: '92%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#E50914', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                            <Sparkles size={12} color="#fff" />
                          </div>
                          <div style={{ background: '#1e1e1e', borderRadius: '16px', borderTopLeftRadius: '4px', padding: '10px 14px', color: '#ccc', fontSize: '13px', lineHeight: 1.6 }}>
                            {renderContent(msg.content)}
                          </div>
                        </div>
                        {msg.recommendations?.length > 0 && (
                          <div style={{ marginLeft: '36px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <p style={{ color: '#555', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>Recommendations</p>
                            {msg.recommendations.map((rec, i) => (
                              <RecCard key={i} rec={rec} onPlay={(m) => { onPlayMovie(m); setOpen(false); }} />
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{ maxWidth: '80%', background: 'rgba(229,9,20,0.18)', border: '1px solid rgba(229,9,20,0.2)', borderRadius: '16px', borderTopRightRadius: '4px', padding: '10px 14px', color: '#fff', fontSize: '13px' }}>
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#E50914', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Sparkles size={12} color="#fff" />
                    </div>
                    <div style={{ background: '#1e1e1e', borderRadius: '16px', borderTopLeftRadius: '4px' }}>
                      <TypingIndicator />
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Suggestion pills (first message only) */}
              {messages.length <= 1 && (
                <div style={{ padding: '0 16px 8px', display: 'flex', gap: '6px', overflowX: 'auto' }} className="hide-scrollbar">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      style={{ flexShrink: 0, fontSize: '11px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#aaa', borderRadius: '20px', padding: '6px 12px', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '8px 12px' }}>
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                    placeholder="Ask me anything about movies…"
                    rows={1}
                    style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '13px', resize: 'none', maxHeight: '80px', lineHeight: '1.5', fontFamily: 'inherit' }}
                  />
                  <button
                    onClick={() => send()}
                    disabled={!input.trim() || loading}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', background: input.trim() && !loading ? '#E50914' : 'rgba(229,9,20,0.3)', border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.2s' }}
                  >
                    <Send size={14} color="#fff" />
                  </button>
                </div>
                <p style={{ color: '#333', fontSize: '10px', textAlign: 'center', marginTop: '6px' }}>Powered by Google Gemini</p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
