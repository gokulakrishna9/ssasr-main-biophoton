import type { ElementType, ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { SPACING } from '../layout/tokens';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface ContentCardProps extends WithSx {
  children: ReactNode;
  /** Whole card triggers an action: selects the `interactive` Card variant. */
  interactive?: boolean;
  /** Uses SPACING.card.compactPadding and compactGap, for Compact pages near their budget. */
  dense?: boolean;
  /** Root element: 'div' (default) or 'section' for a headed block. */
  component?: ElementType;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  'data-testid'?: string;
}

/**
 * One content block in a card. The Theme supplies surface, border, shadow,
 * radius, and hover; this component adds only sibling spacing and trimming of
 * the first and last child margins (design Custom Style Exceptions X1, X2).
 */
export default function ContentCard({
  children,
  interactive,
  dense,
  component = 'div',
  sx,
  ...rest
}: ContentCardProps) {
  const gap = dense ? SPACING.card.compactGap : SPACING.card.gap;
  const padding = dense ? SPACING.card.compactPadding : SPACING.card.padding;
  return (
    <Card
      component={component}
      variant={interactive ? 'interactive' : 'elevation'}
      data-content-card=""
      {...rest}
      sx={mergeSx({ '&:not(:last-child)': { mb: gap } }, sx)}
    >
      <CardContent
        sx={{
          p: padding,
          '&:last-child': { pb: padding },
          // Client-only SPA: the SSR hydration warning for :first-child does not apply.
          '& > :first-child /* emotion-disable-server-rendering-unsafe-selector-warning-please-do-not-use-this-the-warning-exists-for-a-reason */':
            { mt: 0 },
          '& > :last-child': { mb: 0 },
        }}
      >
        {children}
      </CardContent>
    </Card>
  );
}
