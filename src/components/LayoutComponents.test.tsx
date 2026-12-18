import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, Link, useNavigate } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SiteFooter from './SiteFooter';
import PageLayout from './PageLayout';
import ScrollToTop from './ScrollToTop';

const contact = { address: '1 Main St, Hyderabad', phone: '+91 40 1234', email: 'info@ssasr.org' };
const sites = [
  { label: 'Alpha', url: 'https://alpha.example.com' },
  { label: 'Beta', url: 'https://beta.example.com' },
];
const navItems = [{ label: 'Home', path: '/' }];

describe('SiteFooter', () => {
  it('renders contact details and related site links with safe external attributes', () => {
    render(<SiteFooter contact={contact} relatedSites={sites} contactHeading="Contact" relatedSitesHeading="Related" />);
    expect(screen.getByText(contact.address)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: contact.email })).toHaveAttribute('href', `mailto:${contact.email}`);
    expect(screen.getByText('Contact')).toBeInTheDocument();
    const alpha = screen.getByRole('link', { name: 'Alpha' });
    expect(alpha).toHaveAttribute('href', sites[0].url);
    expect(alpha).toHaveAttribute('target', '_blank');
    expect(alpha).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByRole('link', { name: 'Beta' })).toBeInTheDocument();
  });

  it('renders with no related sites', () => {
    render(<SiteFooter contact={contact} relatedSites={[]} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});

describe('PageLayout', () => {
  function renderLayout(child: React.ReactNode) {
    return render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<PageLayout navItems={navItems} contact={contact} relatedSites={sites} title="SSASR" />}>
            <Route index element={child} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders header, routed content and footer', () => {
    renderLayout(<p>page body</p>);
    expect(screen.getByAltText('SSASR')).toBeInTheDocument();
    expect(screen.getByText('page body')).toBeInTheDocument();
    expect(screen.getByText(contact.address)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Alpha' })).toBeInTheDocument();
  });

  it('renders a Stage containing header, main, footer and back-to-top in order', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'scrollY');
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 5000 });
    try {
      const { container } = renderLayout(<p>page body</p>);
      const stage = container.querySelector('[data-stage]') as HTMLElement;
      expect(stage).not.toBeNull();
      const header = stage.querySelector('header') as HTMLElement;
      const main = stage.querySelector('main') as HTMLElement;
      const footer = stage.querySelector('footer') as HTMLElement;
      const backToTop = screen.getByRole('button', { name: 'Back to top' });
      expect(header).not.toBeNull();
      expect(main).not.toBeNull();
      expect(footer).not.toBeNull();
      expect(stage.contains(backToTop)).toBe(true);
      const follows = (a: Node, b: Node) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      expect(follows(header, main)).toBe(true);
      expect(follows(main, footer)).toBe(true);
      expect(follows(footer, backToTop)).toBe(true);
    } finally {
      if (original) Object.defineProperty(window, 'scrollY', original);
      else delete (window as unknown as Record<string, unknown>).scrollY;
    }
  });

  it.each([
    [true, 'auto'],
    [false, 'smooth'],
  ])('back-to-top scrolls with reduce-motion=%s using behavior %s', async (reduce, behavior) => {
    const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
    const originalMatchMedia = window.matchMedia;
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    window.matchMedia = ((query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
      onchange: null,
    })) as unknown as typeof window.matchMedia;
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 5000 });
    try {
      renderLayout(<p>page body</p>);
      await userEvent.click(screen.getByRole('button', { name: 'Back to top' }));
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior });
    } finally {
      window.matchMedia = originalMatchMedia;
      if (originalScrollY) Object.defineProperty(window, 'scrollY', originalScrollY);
      else delete (window as unknown as Record<string, unknown>).scrollY;
    }
  });

  it('wraps only the routed content in the page transition, not the header, footer or back-to-top', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'scrollY');
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 5000 });
    try {
      const { container } = renderLayout(<p>page body</p>);
      const transition = container.querySelector('[data-page-transition]') as HTMLElement;
      expect(transition).not.toBeNull();
      expect(transition).toContainElement(screen.getByText('page body'));
      expect(transition.closest('main')).not.toBeNull();
      expect(transition).not.toContainElement(container.querySelector('header') as HTMLElement);
      expect(transition).not.toContainElement(container.querySelector('footer') as HTMLElement);
      expect(transition).not.toContainElement(screen.getByRole('button', { name: 'Back to top' }));
    } finally {
      if (original) Object.defineProperty(window, 'scrollY', original);
      else delete (window as unknown as Record<string, unknown>).scrollY;
    }
  });
  it('shows the error alert unanimated and recovers on the next route change', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Boom(): never {
      throw new Error('boom');
    }
    render(
      <MemoryRouter initialEntries={['/boom']}>
        <Routes>
          <Route element={<PageLayout navItems={navItems} contact={contact} relatedSites={sites} title="SSASR" />}>
            <Route path="boom" element={<Boom />} />
            <Route path="ok" element={<p>ok page</p>} />
          </Route>
        </Routes>
        <Link to="/ok">to-ok</Link>
      </MemoryRouter>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.closest('[data-page-transition]')).toBeNull();
    await userEvent.click(screen.getByText('to-ok'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('ok page').closest('[data-page-transition]')).not.toBeNull();
    spy.mockRestore();
  });
  it('shows a fallback message when page content throws, keeping header and footer', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Boom(): never {
      throw new Error('boom');
    }
    renderLayout(<Boom />);
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i);
    expect(screen.getByAltText('SSASR')).toBeInTheDocument();
    expect(screen.getByText(contact.address)).toBeInTheDocument();
    spy.mockRestore();
  });
});

function BackLink() {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>back</button>;
}
describe('ScrollToTop', () => {
  let scrollSpy: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    scrollSpy = vi.fn();
    window.scrollTo = scrollSpy as unknown as typeof window.scrollTo;
  });
  afterEach(() => vi.restoreAllMocks());

  it('scrolls to top on mount and on each pathname change', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollToTop />
        <Link to="/other">go</Link>
      </MemoryRouter>,
    );
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' });
    await userEvent.click(screen.getByText('go'));
    expect(scrollSpy).toHaveBeenCalledTimes(2);
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' });
  });

  it('restores the saved position when going back, and 0 when none was saved', async () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 0 });
    render(
      <MemoryRouter initialEntries={['/a']}>
        <ScrollToTop />
        <Link to="/b">go-b</Link>
        <Link to="/c">go-c</Link>
        <BackLink />
      </MemoryRouter>,
    );
    // The user scrolls page A to 400, then moves to B (new page: top).
    (window as unknown as { scrollY: number }).scrollY = 400;
    fireEvent.scroll(window);
    await userEvent.click(screen.getByText('go-b'));
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' });
    // Back to A (POP): the saved 400 is restored.
    await userEvent.click(screen.getByText('back'));
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 400, left: 0, behavior: 'instant' });
  });

  it('scrolls to 0 on POP when the entry has no saved position', async () => {
    render(
      <MemoryRouter initialEntries={['/a', '/b', '/c']} initialIndex={2}>
        <ScrollToTop />
        <BackLink />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByText('back'));
    expect(scrollSpy).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' });
  });
});

