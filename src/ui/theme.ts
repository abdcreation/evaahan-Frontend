import { useEffect, useState } from 'react';

// Palette: logo blue leads, deep ink, red only for SOS.
const light = {
  bg: '#ffffff', sf: '#f2f6fb', sf2: '#e6eef8', ink: '#0f1b2d', mute: '#5a6b82', line: '#dbe4ef',
  br: '#1677e8', br2: '#0b56b8', sos: '#e5372a', ok: '#0f8a4a', warn: '#a86400', bad: '#c92a2a', onBr: '#ffffff',
};
const dark: typeof light = {
  bg: '#0b1220', sf: '#121b2d', sf2: '#1a253b', ink: '#e8eef8', mute: '#93a3bb', line: '#24314a',
  br: '#1677e8', br2: '#5aa5ff', sos: '#e5372a', ok: '#3dd68c', warn: '#f2b43c', bad: '#ff7373', onBr: '#ffffff',
};
export type Colors = typeof light;

const mq = () => window.matchMedia('(prefers-color-scheme: dark)');
export function useColors(): Colors {
  const [isDark, setDark] = useState(() => mq().matches);
  useEffect(() => {
    const m = mq();
    const on = () => setDark(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return isDark ? dark : light;
}

export type Weight = 400 | 500 | 600 | 700 | 800;
// Hierarchy comes from size and colour, so bold weights render as SemiBold.
export const weightOf = (w: Weight) => (w >= 600 ? 600 : w);
