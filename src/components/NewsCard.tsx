import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { guardRequiredField } from '../utils/dataGuard';
import { mergeSx } from '../layout/sx';
import { CARD_RADIUS_FACTOR } from '../theme/templateTokens';
import type { WithSx } from '../layout/types';

export interface NewsCardProps extends WithSx {
  title: string;
  excerpt: string;
  link?: string;
  /** Optional thumbnail, rendered 130px wide and floated left. */
  image?: string;
  /** Optional meta text (e.g. date), rendered at 11px. */
  date?: string;
}

export default function NewsCard({ title, excerpt, link, image, date, sx }: NewsCardProps) {
  guardRequiredField('NewsCard', 'title', title);
  return (
    <Card data-testid="news-card" sx={mergeSx({ overflow: 'hidden' }, sx)}>
    <CardContent sx={{ '&::after': { content: '""', display: 'block', clear: 'both' } }}>
      {image && (
        <Box
          component="img"
          src={image}
          alt={title}
          sx={{
            float: 'left',
            width: 130,
            maxWidth: '100%',
            mr: '20px',
            mb: '10px',
            borderRadius: (t) => `${t.shape.borderRadius * CARD_RADIUS_FACTOR}px`,
          }}
        />
      )}
      <Typography
        variant="h3"
        sx={{
          fontWeight: 700,
          color: 'text.secondary',
          mb: '5px',
          '&:hover': { color: 'primary.main' },
        }}
      >
        {title}
      </Typography>
      {date && (
        <Typography component="div" sx={{ fontSize: 13, color: 'text.primary', mb: '5px' }}>
          {date}
        </Typography>
      )}
      <Typography variant="body2" sx={{ color: 'text.primary' }}>
        {excerpt}
      </Typography>
      {link && (
        <Link
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          underline="none"
          sx={{ fontSize: 13, color: 'text.primary', '&:hover': { color: 'primary.main' } }}
        >
          Read more
        </Link>
      )}
    </CardContent>
    </Card>
  );
}
