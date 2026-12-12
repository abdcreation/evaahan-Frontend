import { useEffect, useState, type ReactNode } from 'react';

const LEAVE_MS = 500; // matches .splash.leave in index.css

/** Plays the 5-second rolling tyre video when the website is opened, then shows the app. Tap to skip. */
export function Splash({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<'play' | 'leave' | 'done'>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'play');
  const leave = () => setPhase((p) => (p === 'play' ? 'leave' : p));

  useEffect(() => {
    if (phase === 'done') return;
    // A video that is slow or blocked must not keep people out of the app.
    const t = setTimeout(phase === 'play' ? leave : () => setPhase('done'), phase === 'play' ? 9000 : LEAVE_MS);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <>
      {phase !== 'play' && children}
      {phase !== 'done' && (
        <div className={`splash${phase === 'leave' ? ' leave' : ''}`} onClick={leave}>
          <video
            src="/tyre.mp4"
            autoPlay
            muted
            playsInline
            aria-label="A tyre rolling along a country road with trees and stones"
            onEnded={leave}
            onError={leave}
          />
          <button type="button" className="intro-skip" onClick={leave}>Skip</button>
        </div>
      )}
    </>
  );
}
