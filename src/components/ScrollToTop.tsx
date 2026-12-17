import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to the top of the window whenever the route pathname changes. */
export default function ScrollToTop(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
