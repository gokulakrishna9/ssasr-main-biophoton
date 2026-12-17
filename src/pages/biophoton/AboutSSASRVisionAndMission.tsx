import { Grid, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import { SPACING } from '../../layout';

const entities = [
  { name: 'SSASR', role: 'Scientific research and technology development. Founded by Bhagawan Sri Sathya Sai Baba.' },
  { name: 'Sri Sathya Sai University for Human Excellence (SSSUHE)', role: 'Higher education and academic research. Sri Madhusudan Sai is its Chancellor.' },
  { name: 'Sri Madhusudan Sai Institute of Medical Sciences & Research (SMSIMSR)', role: 'Medical education and healthcare.' },
];

const AboutSSASRVisionAndMission = () => (
  <PageShell title="Vision & Mission" subtitle="Advancing knowledge. Enabling innovation. Creating impact.">
    <Stack spacing={4}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="overline" color="text.secondary">Vision</Typography>
        <Typography variant="h5" component="blockquote" sx={{ m: 0 }}>
          "To create a forum that supports innovation, discovery, and development through scientific research that is beneficial to society."
        </Typography>
        <Typography variant="body1" sx={{ mt: 2, fontWeight: 600 }}>Invent, Design and Make in India</Typography>
      </Paper>
      <div>
        <ContentCard>
          <Typography variant="h5" component="h2" gutterBottom>The wider ecosystem</Typography>
          <Typography variant="body1">
            SSASR, SSSUHE and SMSIMSR are distinct entities with separate roles. Bhagavan Sri Sathya Sai Baba is the founder of SSASR. Sri Madhusudan Sai is the Chancellor of SSSUHE and part of the broader institutional ecosystem.
          </Typography>
        </ContentCard>
        <Grid container spacing={SPACING.card.gap}>
          {entities.map((e) => (
            <Grid item key={e.name} xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" component="h3" color="text.secondary">{e.name}</Typography>
                <Typography variant="body2" color="text.secondary">{e.role}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </div>
    </Stack>
  </PageShell>
);

export default AboutSSASRVisionAndMission;
