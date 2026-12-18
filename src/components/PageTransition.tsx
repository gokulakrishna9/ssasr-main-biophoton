import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { keyframes } from '@emotion/react';
import { useLocation } from 'react-router-dom';
import { MOTION } from '../layout/tokens';
import { useReducedMotion } from '../utils/useReducedMotion';

/** Fade in while sliding up. Only `opacity` and `transform` change, so no layout work. */
export const pageEnter = keyframes`
  from { opacity: 0; transform: translateY(${MOTION.pageShiftPx}px); }
  to { opacity: 1; transform: none; }
`;

export interface PageTransitionProps {
  children: ReactNode;
}

/**
 * Plays an enter animation on its content whenever the pathname changes. The old page is not held
 * on screen, so navigation is never delayed. `backwards` fill mode applies the first frame before
 * the animation starts and leaves no transform or opacity behind afterwards, so fixed and sticky
 * descendants keep their containing block. Under reduced motion the wrapper stays (so the key
 * still remounts the page) but nothing animates.
 */
export default function PageTransition({ children }: PageTransitionProps) {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  return (
    <Box
      key={pathname}
      data-page-transition={reduceMotion ? 'off' : 'on'}
      sx={
        reduceMotion
          ? undefined
          : (theme) => ({
              animation: `${pageEnter} ${theme.transitions.duration.short}ms ${theme.transitions.easing.easeOut} backwards`,
            })
      }
    >
      {children}
    </Box>
  );
}
