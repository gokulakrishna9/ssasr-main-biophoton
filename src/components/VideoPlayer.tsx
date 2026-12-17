import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { guardRequiredField } from '../utils/dataGuard';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface VideoPlayerProps extends WithSx {
  src: string;
  title: string;
}

export default function VideoPlayer({ src, title, sx }: VideoPlayerProps) {
  guardRequiredField('VideoPlayer', 'src', src);
  return (
    <Box sx={mergeSx({ my: 2 }, sx)}>
      <Typography variant="h3" gutterBottom>
        {title}
      </Typography>
      <Box
        component="video"
        controls
        src={src}
        aria-label={title}
        sx={{ width: '100%', maxWidth: '100%' }}
      />
    </Box>
  );
}
