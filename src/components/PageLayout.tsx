import { Component, useEffect, useState } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { ContactInfo, NavItem, RelatedSite } from '../data/types';
import { backdropSx, stageSx } from '../layout';
import { isPastStickyThreshold } from '../utils/scrollThreshold';
import BackButton, { isFloatingBackPath } from './BackButton';
import BackToTop from './BackToTop';
import PageTransition from './PageTransition';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

export interface PageLayoutProps {
  navItems: NavItem[];
  contact: ContactInfo;
  relatedSites: RelatedSite[];
  /** Optional site title shown in the header. */
  title?: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Changing this value resets the boundary (e.g. on route change). */
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class PageErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('PageLayout: unexpected rendering error', error, info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error">
            Something went wrong while displaying this page. Please try another page or reload.
          </Alert>
        </Container>
      );
    }
    return this.props.children;
  }
}

export default function PageLayout({ navItems, contact, relatedSites, title }: PageLayoutProps) {
  const { pathname } = useLocation();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>('[data-hero], .hero');
      const header = document.querySelector<HTMLElement>('header');
      const threshold = hero ? hero.offsetHeight : (header?.offsetHeight ?? 0);
      setShowBackToTop(isPastStickyThreshold(window.scrollY, threshold));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  const handleBackToTop = () => {
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <Box sx={backdropSx}>
      <Box data-stage sx={stageSx}>
        <SiteHeader navItems={navItems} currentPath={pathname} title={title} />
        <Box component="main" sx={{ flexGrow: 1, width: '100%', boxSizing: 'border-box', position: 'relative' }}>
          {isFloatingBackPath(pathname) && <BackButton placement="floating" />}
          <PageErrorBoundary resetKey={pathname}>
            <PageTransition>
              <Outlet />
            </PageTransition>
          </PageErrorBoundary>
        </Box>
        <SiteFooter contact={contact} relatedSites={relatedSites} sx={{ mt: 'auto' }} />
        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            height: 0,
            display: 'flex',
            justifyContent: 'flex-end',
            pr: 2.5,
          }}
        >
          <BackToTop visible={showBackToTop} onActivate={handleBackToTop} />
        </Box>
      </Box>
    </Box>
  );
}
