import { Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import homeContent from '../../data/biophoton/homeContent';

const AboutSSASRAbout = () => {
  const { address, phone, email } = homeContent.contactInfo;
  return (
    <PageShell title="About SSASR" subtitle="Sai Society for Advanced Scientific Research">
      <Stack spacing={3}>
        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography variant="body1">{homeContent.institutionalStatement}</Typography>
        </ContentCard>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" color="text.secondary" gutterBottom>Organisation details</Typography>
          <Stack component="address" spacing={1} sx={{ fontStyle: 'normal' }}>
            <Typography variant="body2"><strong>Full name:</strong> Sai Society for Advanced Scientific Research (SSASR)</Typography>
            <Typography variant="body2"><strong>Type:</strong> Non-profit research society</Typography>
            <Typography variant="body2"><strong>Founded:</strong> 20 September 2014</Typography>
            <Typography variant="body2"><strong>Registered:</strong> 25 September 2014</Typography>
            <Typography variant="body2"><strong>Founder:</strong> Bhagawan Sri Sathya Sai Baba</Typography>
            <Typography variant="body2"><strong>Address:</strong> {address}</Typography>
            <Typography variant="body2"><strong>Phone:</strong> <a href="tel:+918762261769">{phone}</a></Typography>
            <Typography variant="body2"><strong>Email:</strong> <a href={`mailto:${email}`}>{email}</a></Typography>
          </Stack>
        </Paper>
      </Stack>
    </PageShell>
  );
};

export default AboutSSASRAbout;
