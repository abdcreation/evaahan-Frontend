import { useEffect, useState } from 'react';

const HOLD_MS = 3200; // how long IRA stays once the picture has loaded
const LEAVE_MS = 700; // matches .intro.leave in index.css

/** Opening screen: IRA rises in, greets, then hands over to the sign-in page. Tap anywhere to skip. */
export function Intro({ onLeave, onDone }: { onLeave: () => void; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const leave = () => setLeaving(true);

  // A picture that never loads must not keep people out of sign-in.
  useEffect(() => {
    const t = setTimeout(leave, ready ? HOLD_MS : 6000);
    return () => clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    if (!leaving) return;
    onLeave();
    const t = setTimeout(onDone, LEAVE_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  return (
    <div className={`intro${ready ? ' ready' : ''}${leaving ? ' leave' : ''}`} onClick={leave}>
      <div className="intro-text">
        <div className="intro-hi">Hi, I’m <span>IRA</span></div>
        <div className="intro-sub">Your eVaahan assistant</div>
        <div className="intro-bar"><i style={{ animationDuration: `${HOLD_MS}ms` }} /></div>
      </div>
      <div className="intro-stage">
        <span className="intro-ring" />
        <span className="intro-ring" />
        <span className="intro-ring" />
        <img src="/ira.webp" alt="IRA, the eVaahan assistant" width={583} height={661} onLoad={() => setReady(true)} onError={leave} />
      </div>
      <button type="button" className="intro-skip" onClick={leave}>Skip</button>
    </div>
  );
}
