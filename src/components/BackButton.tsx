import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { mergeSx } from '../layout/sx';
import { MOTION } from '../layout/tokens';
import type { WithSx } from '../layout/types';
import { useCanGoBack } from '../utils/useCanGoBack';

/** Pages without a title bar (the two home pages) get the floating variant from `PageLayout`. */
export const FLOATING_BACK_PATHS = ['/', '/biophoton'] as const;

/** True for the home pages. One trailing slash is ignored. */
export function isFloatingBackPath(pathname: string): boolean {
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return (FLOATING_BACK_PATHS as readonly string[]).includes(normalized);
}

export interface BackButtonProps extends WithSx {
  /** "inline" sits in the title bar. "floating" overlays the top-left corner of the page content. */
  placement?: 'inline' | 'floating';
}

/** Extra hit area above and below the 28px button so the tap target reaches 44px below md. */
const HIT_AREA_PX = (MOTION.tapTargetPx - MOTION.backButtonHeightPx) / 2;
/** Width of the arrow-only button below sm, and the side extension that brings its hit area to 44px. */
const ICON_ONLY_WIDTH_PX = 36;
const HIT_AREA_X_PX = (MOTION.tapTargetPx - ICON_ONLY_WIDTH_PX) / 2;

/**
 * Returns the user to the previous page. Rendered only when the user navigated here from another
 * page of this site (`useCanGoBack`); on a direct entry it renders nothing and leaves no gap.
 */
export default function BackButton({ placement = 'inline', sx }: BackButtonProps) {
  const canGoBack = useCanGoBack();
  const navigate = useNavigate();
  if (!canGoBack) return null;

  return (
    <Button
      variant="contained"
      disableElevation
      size="small"
      startIcon={<ArrowBackIcon />}
      aria-label="Go back"
      data-testid="back-button"
      data-placement={placement}
      onClick={() => navigate(-1)}
      sx={mergeSx(
        (theme) => ({
          // White pill with dark-orange text: 4.5:1 or better, which white on the orange bar is not.
          bgcolor: 'common.white',
          color: 'primary.dark',
          '&:hover': { bgcolor: alpha(theme.palette.common.white, 0.9) },
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.text.secondary}`,
            outlineOffset: 2,
          },
          // Fixed height so the title bar does not grow when the button appears.
          height: MOTION.backButtonHeightPx,
          minHeight: 0,
          minWidth: 0,
          py: 0,
          lineHeight: 1,
          flexShrink: 0,
          // The theme gives every button a 44px minimum below md; keep the box small and
          // restore the 44px tap target with a transparent hit area.
          // Phones: arrow only (Requirement 3.3), so long titles keep their line count.
          // The accessible name stays "Go back" through aria-label.
          [theme.breakpoints.down('sm')]: {
            width: ICON_ONLY_WIDTH_PX,
            px: 0,
            '& .MuiButton-startIcon': { m: 0 },
            '& [data-back-label]': { display: 'none' },
          },
          [theme.breakpoints.down('md')]: {
            minHeight: 0,
            minWidth: 0,
            '&::after': {
              content: '""',
              position: 'absolute',
              left: -HIT_AREA_X_PX,
              right: -HIT_AREA_X_PX,
              top: -HIT_AREA_PX,
              bottom: -HIT_AREA_PX,
            },
          },
          ...(placement === 'floating'
            ? {
                position: 'absolute',
                top: 12,
                left: theme.spacing(2),
                zIndex: 2,
                [theme.breakpoints.up('md')]: { left: theme.spacing(4) },
                [theme.breakpoints.up('xl')]: { left: theme.spacing(10) },
              }
            : {}),
        }),
        sx,
      )}
    >
      <span data-back-label>Back</span>
    </Button>
  );
}
