import Fab from '@mui/material/Fab';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface BackToTopProps extends WithSx {
  /** Whether the control is shown (scroll position is past the sticky threshold). */
  visible: boolean;
  /** Called when the control is activated. */
  onActivate: () => void;
}

/**
 * Bottom-right button that returns the user to the top of the page.
 * Positioned absolutely: render it inside a positioned zero-height wrapper
 * (PageLayout uses a sticky one inside the Stage).
 */
export default function BackToTop({ visible, onActivate, sx }: BackToTopProps) {
  if (!visible) {
    return null;
  }

  return (
    <Fab
      color="secondary"
      size="medium"
      aria-label="Back to top"
      onClick={onActivate}
      sx={mergeSx({ position: 'absolute', right: 20, bottom: 20, zIndex: 1100 }, sx)}
    >
      <KeyboardArrowUpIcon />
    </Fab>
  );
}
