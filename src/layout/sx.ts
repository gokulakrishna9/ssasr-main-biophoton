import type { SxProps, Theme } from '@mui/material/styles';
import { LAYOUT } from './tokens';

/**
 * Merges a component's base styles with a caller's `sx`.
 * Passed styles come last, so they override the base styles.
 */
export function mergeSx(base: SxProps<Theme>, extra?: SxProps<Theme>): SxProps<Theme> {
  return [base, ...(Array.isArray(extra) ? extra : [extra])] as SxProps<Theme>;
}

/** Fills the viewport and centers the Stage on both axes. */
export const backdropSx = {
  display: 'flex',
  minHeight: '100vh',
  bgcolor: 'grey.300',
} as const;

/**
 * The 1920px page frame. The media query below is the same string that
 * `theme.breakpoints.up(LAYOUT.stageWidth)` produces; it is written out so the
 * style stays a plain object that tests can inspect.
 */
export const stageSx = {
  width: '100%',
  maxWidth: LAYOUT.stageWidth,
  minHeight: `min(100vh, ${LAYOUT.stageHeight}px)`,
  m: 'auto',
  display: 'flex',
  flexDirection: 'column',
  bgcolor: 'background.default',
  [`@media (min-width:${LAYOUT.stageWidth}px)`]: { boxShadow: 4 },
} as const;

/** Content width and gutters shared by `PageContainer`. */
export const contentSx = {
  maxWidth: LAYOUT.stageWidth,
  px: { xs: 2, md: 4, xl: 10 },
} as const;
