import { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

export interface PublicationCardProps extends WithSx {
  title: string;
  authors: string;
  year: number;
  type: string;
  journal?: string;
  doi?: string;
  abstract?: string;
}

export default function PublicationCard({ title, authors, year, journal, doi, type, abstract, sx }: PublicationCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <Paper variant="outlined" sx={mergeSx({ p: 2, mb: 2 }, sx)}>
      <Chip label={String(type).replace(/-/g, ' ')} size="small" color="primary" sx={{ mb: 1 }} />
      <Typography variant="subtitle1" fontWeight={600}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {authors} · {year}
      </Typography>
      {journal && (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {journal}
        </Typography>
      )}
      {abstract && (
        <>
          <Button size="small" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            {open ? 'Hide abstract' : 'Show abstract'}
          </Button>
          <Collapse in={open}>
            <Typography variant="body2">{abstract}</Typography>
          </Collapse>
        </>
      )}
      {doi && (
        <Link
          href={`https://doi.org/${doi}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ mt: 1, display: 'block' }}
        >
          View Publication →
        </Link>
      )}
    </Paper>
  );
}
