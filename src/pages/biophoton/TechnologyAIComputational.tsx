import { Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const TechnologyAIComputational = () => {
  return (
    <PageShell title="AI and Computational Science" subtitle="Planned analysis of UPE signals">
      <Stack spacing={3}>
        <EvidenceMaturityLabel level={1} />
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Planned research direction</Typography>
          <Typography sx={{ mb: 2 }}>
            SSASR plans to study machine learning methods for spectral classification and temporal analysis of UPE
            signals.
          </Typography>
          <Typography fontWeight={600}>
            This is a planned future research direction. It is not a deployed system.
          </Typography>
        </Paper>
      </Stack>
    </PageShell>
  );
};

export default TechnologyAIComputational;
