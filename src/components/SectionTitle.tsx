import Typography from '@mui/material/Typography';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface SectionTitleProps extends WithSx {
  children: string;
  centered?: boolean;
}

export default function SectionTitle({ children, centered = false, sx }: SectionTitleProps) {
  return (
    <Typography
      component="h2"
      sx={mergeSx({
        fontFamily: 'inherit',
        fontSize: '0.9375rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '1px',
        color: 'text.secondary',
        position: 'relative',
        pb: '15px',
        mb: '25px',
        textAlign: centered ? 'center' : 'left',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: 0,
          height: '3px',
          width: '65px',
          backgroundColor: 'primary.main',
          ...(centered ? { left: '50%', transform: 'translateX(-50%)' } : { left: 0 }),
        },
      }, sx)}
    >
      {children}
    </Typography>
  );
}
