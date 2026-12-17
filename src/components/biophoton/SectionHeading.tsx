import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import SectionTitle from '../SectionTitle';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

export interface SectionHeadingProps extends WithSx {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  divider?: boolean;
}

/** Section heading using the shared SectionTitle style, with an optional subtitle. */
export default function SectionHeading({ title, subtitle, align = 'left', divider = false, sx }: SectionHeadingProps) {
  return (
    <Box sx={mergeSx({ mb: 3 }, sx)}>
      <SectionTitle centered={align === 'center'}>{title}</SectionTitle>
      {subtitle && (
        <Typography variant="subtitle1" color="text.secondary" sx={{ textAlign: align, mt: -1.5 }}>
          {subtitle}
        </Typography>
      )}
      {divider && <Divider sx={{ mt: 2 }} />}
    </Box>
  );
}
