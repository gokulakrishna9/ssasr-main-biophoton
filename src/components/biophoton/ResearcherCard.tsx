import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmailIcon from '@mui/icons-material/Email';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0][0]?.toUpperCase() ?? '';
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export interface ResearcherCardProps extends WithSx {
  name: string;
  role?: string;
  affiliation?: string;
  photo?: string;
  bio?: string;
  orcid?: string;
  email?: string;
  verificationNote?: string;
}

export default function ResearcherCard({
  name,
  role,
  affiliation,
  photo,
  bio,
  orcid,
  email,
  verificationNote,
  sx,
}: ResearcherCardProps) {
  const initials = getInitials(name);

  return (
    <Card sx={mergeSx({ height: '100%' }, sx)}>
      <CardContent>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          {photo ? (
            <Avatar src={photo} alt={name} sx={{ width: 72, height: 72 }} />
          ) : (
            <Avatar sx={{ width: 72, height: 72, bgcolor: 'primary.main' }}>{initials}</Avatar>
          )}
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" color="text.secondary" fontWeight={600}>
              {name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {role}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {affiliation}
            </Typography>
          </Box>
        </Box>
        {bio && (
          <Typography variant="body2" mt={2}>
            {bio}
          </Typography>
        )}
        <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {orcid && (
            <Chip
              component="a"
              href={`https://orcid.org/${orcid}`}
              target="_blank"
              rel="noopener noreferrer"
              label={`ORCID: ${orcid}`}
              size="small"
              icon={<OpenInNewIcon fontSize="small" />}
              clickable
            />
          )}
          {email && (
            <Chip
              component="a"
              href={`mailto:${email}`}
              label={email}
              size="small"
              icon={<EmailIcon fontSize="small" />}
              clickable
            />
          )}
        </Box>
        {verificationNote && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {verificationNote}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
