import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface ContentSectionProps extends WithSx {
  heading?: string;
  paragraphs: string[];
  /** Text column count per breakpoint (default one column). */
  columns?: { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
}

export default function ContentSection({
  heading,
  paragraphs,
  columns = { xs: 1 },
  sx,
}: ContentSectionProps) {
  const multiColumn = Object.values(columns).some((n) => (n ?? 1) > 1);
  return (
    <Box
      component="section"
      sx={mergeSx(
        {
          my: 3,
          maxWidth: multiColumn ? 'none' : '100ch',
          mx: 'auto',
          columnCount: columns,
          columnGap: 5,
          '& li': { color: 'text.primary' },
          '& img': { maxWidth: '100%', height: 'auto', display: 'block', marginTop: '35px', marginBottom: '35px' },
        },
        sx,
      )}
    >
      {heading && (
        <Typography
          variant="h2"
          sx={{ color: 'text.secondary', marginBottom: '2%', columnSpan: 'all' }}
        >
          {heading}
        </Typography>
      )}
      {(paragraphs ?? []).map((p, i) => (
        <Typography
          key={i}
          variant="body1"
          paragraph
          sx={{ color: 'text.primary', textAlign: 'justify', breakInside: 'avoid' }}
        >
          {p}
        </Typography>
      ))}
    </Box>
  );
}
