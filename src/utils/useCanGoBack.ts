import { useLocation } from 'react-router-dom';

/**
 * True when the user navigated to the current page from another page of this site.
 * React Router stores a history index (`idx`) in `window.history.state`: 0 on the first
 * entry of the visit, +1 on each push, unchanged on replace. `idx > 0` therefore means an
 * earlier in-site entry exists, and a first-visit redirect (replace) still reads 0.
 * This is the only place that reads `idx`.
 */
export function useCanGoBack(): boolean {
  useLocation(); // re-render on every navigation
  if (typeof window === 'undefined') return false;
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' && idx > 0;
}
