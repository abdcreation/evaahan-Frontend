// Voice for IRA, using the browser's own speech features (no key or server needed).
// Chrome, Edge and Safari can listen; Chrome sends the audio to Google to turn it into text.
import { useEffect, useRef, useState } from 'react';
import { toast } from './feedback';

interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

const ERRORS: Record<string, string> = {
  'not-allowed': 'The microphone is blocked. Allow it for this site to talk to IRA.',
  'service-not-allowed': 'The microphone is blocked. Allow it for this site to talk to IRA.',
  'audio-capture': 'No microphone was found on this device.',
  'no-speech': 'I did not hear anything. Tap the microphone and try again.',
  network: 'Voice needs an internet connection. Please type instead.',
};

export function speak(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-IN';
  window.speechSynthesis.speak(u);
}

export function useListen(onText: (text: string, final: boolean) => void) {
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);

  useEffect(() => () => { rec.current?.abort(); window.speechSynthesis?.cancel(); }, []);

  const toggle = () => {
    if (rec.current) return rec.current.stop();
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) return toast('This browser cannot take voice input. Try Chrome or Edge, or type instead.');
    window.speechSynthesis?.cancel(); // so IRA does not hear herself
    const r = new SR();
    r.lang = 'en-IN';
    r.interimResults = true;
    r.onresult = (e) => {
      const all = Array.from(e.results);
      onText(all.map((x) => x[0].transcript).join(''), all[all.length - 1].isFinal);
    };
    r.onerror = (e) => { if (e.error !== 'aborted') toast(ERRORS[e.error] ?? 'Voice input did not work. Please type instead.'); };
    r.onend = () => { rec.current = null; setListening(false); };
    rec.current = r;
    setListening(true);
    r.start();
  };

  return { listening, toggle };
}
