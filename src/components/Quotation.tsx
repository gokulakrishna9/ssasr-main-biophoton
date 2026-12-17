import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface QuotationProps extends WithSx {
  text: string;
  attribution: string;
}

export default function Quotation({ text, attribution, sx }: QuotationProps) {
  return (
    <Box component="figure" sx={mergeSx({ my: 3, mx: 0 }, sx)}>
      <Typography component="blockquote" variant="h6" sx={{ fontStyle: 'italic', m: 0 }}>
        {text}
      </Typography>
      <Typography
        component="figcaption"
        variant="body2"
        sx={{ mt: 1, color: 'text.primary', fontSize: '13px' }}
      >
        {attribution}
      </Typography>
    </Box>
  );
}
