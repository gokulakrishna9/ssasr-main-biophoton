import { Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';

const partners = [
  {
    name: 'Sri Sathya Sai University for Human Excellence (SSSUHE)',
    location: 'India',
    text: 'A university for higher education and academic research. SSSUHE scholars and faculty collaborate with SSASR on biophotonics and life sciences research.',
  },
  {
    name: 'Sri Madhusudan Sai Institute of Medical Sciences & Research (SMSIMSR)',
    location: 'India',
    text: 'An institution for medical education and healthcare, and a host of joint SSASR seminars.',
  },
  {
    name: 'Palacký University Olomouc',
    location: 'Czech Republic',
    text: 'In March 2026, SSSUHE and SSASR formalised a research collaboration with Palacký University through a Memorandum of Understanding and Letters of Intent. The Department of Biophysics contributes expertise in ultra-weak photon emission and oxidative stress.',
  },
];

const AboutSSASRInstitutionalPartners = () => (
  <PageShell title="Institutional Partners" subtitle="Organisations working with SSASR">
    <Stack spacing={3}>
      {partners.map((p) => (
        <Paper key={p.name} variant="outlined" component="section" sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" color="text.secondary">{p.name}</Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>{p.location}</Typography>
          <Typography variant="body1">{p.text}</Typography>
        </Paper>
      ))}
    </Stack>
  </PageShell>
);

export default AboutSSASRInstitutionalPartners;
