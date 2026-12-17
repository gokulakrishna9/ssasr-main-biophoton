import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

export interface BiophotonNewsCardProps extends WithSx {
  title: string;
  date: string;
  type: string;
  summary?: string;
  image?: string | { src: string; alt?: string } | null;
}

export default function BiophotonNewsCard({ title, date, summary, type, image, sx }: BiophotonNewsCardProps) {
  const src = typeof image === 'string' ? image : image?.src;
  const alt = typeof image === 'string' ? undefined : image?.alt;
  const formattedDate = new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Card sx={mergeSx({ height: '100%', display: 'flex', flexDirection: 'column' }, sx)}>
      {src && <CardMedia component="img" height="160" image={src} alt={alt || title} />}
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Chip label={type} size="small" color="primary" variant="outlined" />
          <Typography variant="caption" color="text.secondary">
            {formattedDate}
          </Typography>
        </Box>
        <Typography variant="h6" color="text.secondary" fontWeight={600} gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {summary}
        </Typography>
      </CardContent>
    </Card>
  );
}
