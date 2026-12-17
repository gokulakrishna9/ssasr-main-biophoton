import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { guardRequiredField } from '../utils/dataGuard';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface ContactDetailsProps extends WithSx {
  address: string;
  phone: string;
  email: string;
}

export default function ContactDetails({ address, phone, email, sx }: ContactDetailsProps) {
  guardRequiredField('ContactDetails', 'address', address);
  guardRequiredField('ContactDetails', 'phone', phone);
  guardRequiredField('ContactDetails', 'email', email);
  return (
    <Box component="address" sx={mergeSx({ fontStyle: 'normal', my: 2 }, sx)}>
      <Typography variant="body1" paragraph>
        {address}
      </Typography>
      <Typography variant="body1">
        Phone: <Link href={`tel:${(phone ?? '').replace(/\s+/g, '')}`}>{phone}</Link>
      </Typography>
      <Typography variant="body1">
        Email: <Link href={`mailto:${email}`}>{email}</Link>
      </Typography>
    </Box>
  );
}
