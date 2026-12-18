import Box from '@mui/material/Box';
import PageContainer from './PageContainer';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';
import BackButton from './BackButton';

export interface Breadcrumb {
  label: string;
  path?: string;
}

export interface PageTitleProps extends WithSx {
  title: string;
  breadcrumbs: Breadcrumb[];
}

export default function PageTitle({ title, breadcrumbs, sx }: PageTitleProps) {
  const crumbs = breadcrumbs ?? [];
  const crumbStyle = { color: 'common.white', opacity: 0.8, fontSize: '13px' };
  return (
    <Box component="section" data-card-exempt="title bar" sx={mergeSx({ bgcolor: 'primary.main', color: 'common.white', pt: '18px', pb: '15px' }, sx)}>
      <PageContainer>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: { xs: 1, sm: 2 } }}>
          <Typography
            variant="h1"
            sx={{ fontSize: { xs: '1.5rem', md: '1.875rem' }, m: 0, color: 'common.white', flex: 1, minWidth: 0 }}
          >
            {title}
          </Typography>
          <BackButton />
        </Box>
        <Breadcrumbs aria-label="breadcrumb" sx={{ ...crumbStyle, '& .MuiBreadcrumbs-separator': { color: 'common.white' } }}>
          {crumbs.map((c, i) =>
            c.path && i < crumbs.length - 1 ? (
              <Link key={i} component={RouterLink} to={c.path} underline="hover" sx={crumbStyle}>
                {c.label}
              </Link>
            ) : (
              <Typography key={i} component="span" aria-current="page" sx={crumbStyle}>
                {c.label}
              </Typography>
            ),
          )}
        </Breadcrumbs>
      </PageContainer>
    </Box>
  );
}