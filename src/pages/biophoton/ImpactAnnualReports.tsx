import { Alert, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';

const ImpactAnnualReports = () => (
  <PageShell
    title="Annual Reports"
    subtitle="Yearly summaries of SSASR activity"
    breadcrumbs={[{ label: 'Impact', to: '/biophoton/impact/research-impact' }, { label: 'Annual Reports' }]}
  >
    <ContentCard>
    <Stack spacing={3}>
      <Typography variant="body1">
        Annual reports will summarise research activity, publications, facilities, collaborations and governance for each year.
      </Typography>
      <Alert severity="info">No reports have been published yet.</Alert>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default ImpactAnnualReports;
