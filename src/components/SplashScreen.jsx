import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [phase, setPhase] = useState('hold'); // hold → zoom → done

  useEffect(() => {
    // Hold for 1.2s then zoom-out/fade
    const zoomTimer = setTimeout(() => setPhase('zoom'), 1200);
    // Unmount after full 3s
    const doneTimer = setTimeout(() => onFinish(), 3000);
    return () => {
      clearTimeout(zoomTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center"
      style={{
        backgroundColor: '#000000',
        opacity: phase === 'zoom' ? 0 : 1,
        transition: phase === 'zoom' ? 'opacity 1.8s ease-in-out' : 'none',
      }}
    >
      {/* Ambient red glow behind N */}
      <div
        className="absolute"
        style={{
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(229,9,20,0.35) 0%, transparent 70%)',
          filter: 'blur(40px)',
          transform: phase === 'zoom' ? 'scale(3)' : 'scale(1)',
          transition: phase === 'zoom' ? 'transform 1.8s ease-in-out' : 'none',
        }}
      />

      {/* The N logo */}
      <div
        style={{
          position: 'relative',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 900,
          fontSize: phase === 'zoom' ? '28vw' : '14vw',
          color: '#E50914',
          letterSpacing: '-0.05em',
          lineHeight: 1,
          textShadow:
            '0 0 80px rgba(229,9,20,0.6), 0 0 160px rgba(229,9,20,0.3)',
          transition: phase === 'zoom' ? 'font-size 1.8s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none',
          userSelect: 'none',
        }}
      >
        N
      </div>

      {/* Subtitle */}
      <div
        style={{
          position: 'absolute',
          bottom: '10vh',
          color: 'rgba(255,255,255,0.5)',
          fontSize: '0.85rem',
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          fontFamily: "'Inter', sans-serif",
          opacity: phase === 'zoom' ? 0 : 1,
          transition: 'opacity 0.6s ease',
        }}
      >
        NETFLIXAI
      </div>
    </div>
  );
}
