import { useEffect, useState } from 'react';

/** True on laptop/desktop widths: the app then shows a side menu and uses the extra room. */
export const WIDE_QUERY = '(min-width: 960px)';

export function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const m = window.matchMedia(WIDE_QUERY);
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}
