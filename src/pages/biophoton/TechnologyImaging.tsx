import { Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const TechnologyImaging = () => {
  return (
    <PageShell title="Imaging" subtitle="Spatial mapping of biophoton emission">
      <Stack spacing={3}>
        <EvidenceMaturityLabel level={3} />
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>CCD-based biophoton imaging</Typography>
          <Typography>
            SSASR uses cryogenic CCD cameras for two-dimensional in-vivo biophoton imaging, which records where
            emission occurs across a specimen.
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Training and collaboration</Typography>
          <Typography>
            SSASR researchers have trained on the Oxford Instruments Andor BC43 sCMOS system at Palacký University
            Olomouc, Czech Republic.
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Future direction</Typography>
          <Typography>
            Multispectral UPE imaging, which combines spatial mapping with wavelength-resolved measurement, is a
            planned research direction.
          </Typography>
        </Paper>
      </Stack>
    </PageShell>
  );
};

export default TechnologyImaging;
