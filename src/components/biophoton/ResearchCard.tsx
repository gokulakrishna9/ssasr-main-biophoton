import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

export interface ResearchCardProps extends WithSx {
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  onClick?: () => void;
  elevation?: number;
}

export default function ResearchCard({
  title,
  description,
  image,
  imageAlt,
  onClick,
  elevation,
  sx,
}: ResearchCardProps) {
  return (
    <Card
      variant={onClick ? 'interactive' : 'elevation'}
      elevation={elevation}
      sx={mergeSx({ height: '100%', display: 'flex', flexDirection: 'column' }, sx)}
      onClick={onClick}
    >
      {image && <CardMedia component="img" height="180" image={image} alt={imageAlt || title} />}
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" color="text.secondary" fontWeight={600} gutterBottom>
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {description}
        </Typography>
      </CardContent>
      {onClick && (
        <CardActions>
          <Button size="small" onClick={onClick}>
            Learn more →
          </Button>
        </CardActions>
      )}
    </Card>
  );
}
