import { Alert, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';

const ImpactFundingReports = () => (
  <PageShell
    title="Funding Reports"
    subtitle="Transparency on how research funds are used"
    breadcrumbs={[{ label: 'Impact', to: '/biophoton/impact/research-impact' }, { label: 'Funding Reports' }]}
  >
    <ContentCard>
    <Stack spacing={3}>
      <Typography variant="body1">
        Funding reports will describe funds received and how they were applied to research programmes, equipment and researcher support.
      </Typography>
      <Alert severity="info">No reports have been published yet.</Alert>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default ImpactFundingReports;
