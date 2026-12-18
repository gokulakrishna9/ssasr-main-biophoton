import { act, render } from '@testing-library/react';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { routes } from '../../router/routes';
import { theme } from '../../theme/theme';

// jsdom's AbortSignal is not accepted by Node's native Request, which the router builds on every
// client-side navigation. Drop the signal from Request init so navigation works under jsdom.
const NativeRequest = globalThis.Request;
class JsdomSafeRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    if (init && 'signal' in init) {
      const { signal: _signal, ...rest } = init;
      super(input, rest);
    } else {
      super(input, init);
    }
  }
}
if (globalThis.Request === NativeRequest) {
  globalThis.Request = JsdomSafeRequest as typeof Request;
}

// jsdom does not implement window.scrollTo, which ScrollToTop calls on every navigation.
window.scrollTo = (() => {}) as typeof window.scrollTo;

export type AppRouter = ReturnType<typeof createBrowserRouter>;

/**
 * Renders the whole app on a browser router (jsdom has a real history API, so
 * `window.history.state.idx` behaves as in a browser).
 * - `direct: true`: the page is the first entry of the visit (typed URL, bookmark, new tab).
 * - `direct: false`: the visit starts at `/` and the router navigates to `path` (a click from another page).
 */
export async function renderApp(path: string, { direct }: { direct: boolean }) {
  window.history.replaceState(null, '', direct ? path : '/');
  const router = createBrowserRouter(routes);
  const view = render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  const go = async (to: string | number) => {
    await act(async () => {
      await router.navigate(to as string);
    });
  };
  if (!direct && path !== '/') {
    await go(path);
  }
  return { router, view, go };
}

/** Resolves once pending router work has flushed. */
export async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}
