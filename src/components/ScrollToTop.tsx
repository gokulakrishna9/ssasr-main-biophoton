import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Scroll position of each history entry, keyed by location key. Lives for the page session. */
const positions = new Map<string, number>();

/**
 * Scrolls instantly before paint on every navigation: to the top for a new page, and to the
 * saved position when the user goes back or forward (POP). The browser's own restoration is
 * switched off because it runs before React has rendered the page and clamps to the wrong
 * height. `behavior: "instant"` ignores the smooth `scroll-behavior` set on `html`, so the new
 * page is already in place when its fade-in starts.
 */
export default function ScrollToTop(): null {
  const { key } = useLocation();
  const type = useNavigationType();
  const keyRef = useRef(key);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onScroll = () => positions.set(keyRef.current, window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    keyRef.current = key;
    const top = type === 'POP' ? (positions.get(key) ?? 0) : 0;
    window.scrollTo({ top, left: 0, behavior: 'instant' });
  }, [key, type]);

  return null;
}
