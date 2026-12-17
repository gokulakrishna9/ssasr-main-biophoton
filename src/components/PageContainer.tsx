import type { ReactNode } from 'react';
import Container from '@mui/material/Container';
import { contentSx, mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface PageContainerProps extends WithSx {
  children?: ReactNode;
}

/** Content container that spans the Stage width with responsive gutters. */
export default function PageContainer({ children, sx }: PageContainerProps) {
  return (
    <Container maxWidth={false} sx={mergeSx(contentSx, sx)}>
      {children}
    </Container>
  );
}
