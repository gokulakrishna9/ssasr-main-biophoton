import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const CollaborateAgricultural = () => (
  <PageShell
    title="Agricultural Collaboration"
    subtitle="UPE-based plant stress research"
    breadcrumbs={[{ label: 'Collaborate', to: '/biophoton/collaborate/academic' }, { label: 'Agricultural' }]}
  >
    <ContentCard>
    <Stack spacing={3}>
      <Box><EvidenceMaturityLabel level={3} /></Box>
      <Alert severity="info">Research direction: this work is at the laboratory research stage.</Alert>
      <Typography variant="body1">
        SSASR studies ultra-weak photon emission (UPE) as an optical readout of plant stress. A 2025 peer-reviewed study in Theoretical and Experimental Plant Physiology used photon detection with bandpass filters to examine the response of Arabidopsis thaliana to mechanical injury.
      </Typography>
      <Typography variant="body1">
        Possible future studies include UPE-based optical phenotyping and plant stress monitoring relevant to precision agriculture. These would need validation on other species and under field-relevant conditions before any application is considered.
      </Typography>
      <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Discuss an Agricultural Study" /></Box>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default CollaborateAgricultural;
