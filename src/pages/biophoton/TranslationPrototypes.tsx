import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';
import ContentCard from '../../components/ContentCard';

const TranslationPrototypes = () => (
  <PageShell
    title="Prototypes"
    subtitle="Laboratory measurement systems and planned development"
    breadcrumbs={[{ label: 'Translation', to: '/biophoton/translation/technology-pipeline' }, { label: 'Prototypes' }]}
  >
    <Stack spacing={3}>
      <Box><EvidenceMaturityLabel level={3} /></Box>
      <ContentCard>
      <Stack spacing={3}>
      <Typography variant="h5">Current: Laboratory UPE Measurement System</Typography>
      <Typography variant="body1">
        The BPE Lab at Muddenahalli houses a laboratory ultra-weak photon emission measurement system. It uses a custom-built dark chamber, photomultiplier tubes and optical bandpass filters. It is a research instrument, not a commercial product.
      </Typography>
      <Typography variant="h5">Planned: Multispectral UPE Imaging Prototype</Typography>
      <Typography variant="body1">
        A multispectral UPE imaging prototype is planned. It has not been built, and its performance has not been demonstrated.
      </Typography>
      <Alert severity="info">Prototype status is described as a research plan. Further validation is needed before any application.</Alert>
      </Stack>
      </ContentCard>
    </Stack>
  </PageShell>
);

export default TranslationPrototypes;
