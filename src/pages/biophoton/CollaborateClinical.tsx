import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const CollaborateClinical = () => (
  <PageShell
    title="Biomedical Collaboration"
    subtitle="Biomedical research questions under investigation"
    breadcrumbs={[{ label: 'Collaborate', to: '/biophoton/collaborate/academic' }, { label: 'Biomedical' }]}
  >
    <ContentCard>
    <Stack spacing={3}>
      <Box><EvidenceMaturityLabel level={2} /></Box>
      <Alert severity="warning">
        Biomedical and clinical-relevance questions about ultra-weak photon emission (UPE) are under investigation. No clinical use is claimed.
      </Alert>
      <Typography variant="body1">
        UPE is studied as a possible optical indicator of oxidative metabolism and reactive oxygen species. Whether such signals relate to human physiological states is a research question that needs careful, independent study.
      </Typography>
      <Typography variant="body1">
        Joint work with Sri Madhusudan Sai Institute of Medical Sciences & Research (SMSIMSR) is a potential collaboration. It is not an established project.
      </Typography>
      <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Discuss a Research Collaboration" /></Box>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default CollaborateClinical;
