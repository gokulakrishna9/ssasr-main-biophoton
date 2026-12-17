import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { ContainerProps } from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import PageTitle from '../PageTitle';
import PageContainer from '../PageContainer';
import type { WithSx } from '../../layout/types';

export interface PageShellCrumb {
  label: string;
  to?: string;
}

export interface PageShellProps extends WithSx {
  title: string;
  subtitle?: string;
  breadcrumbs?: PageShellCrumb[];
  children?: ReactNode;
  maxWidth?: ContainerProps['maxWidth'];
}

/** Page layout for BioPhoton pages: shared title bar (PageTitle), optional subtitle, then content. */
export default function PageShell({ title, subtitle, breadcrumbs, children, maxWidth = false, sx }: PageShellProps) {
  const crumbs = (breadcrumbs ?? []).map((c) => ({ label: c.label, path: c.to }));
  const content = (
    <Box pt={4} pb={8}>
      {subtitle && (
        <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }} data-card-exempt="page subtitle">
          {subtitle}
        </Typography>
      )}
      {children}
    </Box>
  );
  return (
    <Box sx={sx}>
      <PageTitle title={title} breadcrumbs={crumbs} />
      {maxWidth === false ? <PageContainer>{content}</PageContainer> : <Container maxWidth={maxWidth}>{content}</Container>}
    </Box>
  );
}
