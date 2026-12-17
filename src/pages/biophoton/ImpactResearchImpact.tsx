import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';

const tracked = ['Publications', 'Projects', 'Researchers', 'Facilities', 'Collaborations'];
const facts = [
  '1 peer-reviewed journal article (2025)',
  '1 US patent (details pending confirmation)',
  'BPE Lab operational since January 2018',
  'Collaboration MOU with Palacký University Olomouc (March 2026)',
];

const ImpactResearchImpact = () => (
  <PageShell
    title="Research Impact"
    subtitle="What SSASR will track and report"
    breadcrumbs={[{ label: 'Impact', to: '/biophoton/impact/research-impact' }, { label: 'Research Impact' }]}
  >
    <ContentCard>
    <Stack spacing={3}>
      <Typography variant="body1">SSASR intends to track the following:</Typography>
      <Box component="ul" sx={{ pl: 3, m: 0 }}>
        {tracked.map((t) => (
          <Typography component="li" variant="body1" key={t}>{t}</Typography>
        ))}
      </Box>
      <Alert severity="info">Figures will be shown only after verification. No counters are displayed yet.</Alert>
      <Typography variant="h5">Verified Facts</Typography>
      <Box component="ul" sx={{ pl: 3, m: 0 }}>
        {facts.map((f) => (
          <Typography component="li" variant="body1" key={f}>{f}</Typography>
        ))}
      </Box>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default ImpactResearchImpact;
