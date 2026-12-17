import { Paper, Stack, Typography, List, ListItem, ListItemText } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const specs = [
  '52 mm photomultiplier tubes (PMTs) for photon detection',
  'Custom-built dark boxes cooled down to -23.5 °C to reduce thermal noise',
  'Cryogenic full-frame CCD cameras for two-dimensional in-vivo imaging',
];

const TechnologyBiophotonics = () => {
  return (
    <PageShell title="Biophotonics" subtitle="Detecting and measuring light from biological systems">
      <Stack spacing={3}>
        <EvidenceMaturityLabel level={3} />
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Detection approach</Typography>
          <Typography>
            SSASR uses PMT-based photon detection together with bandpass optical filters to measure ultra-weak
            photon emission from biological samples and to resolve it by wavelength.
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary">BPE Lab specifications</Typography>
          <List>
            {specs.map((s) => (
              <ListItem key={s}><ListItemText primary={s} /></ListItem>
            ))}
          </List>
        </Paper>
      </Stack>
    </PageShell>
  );
};

export default TechnologyBiophotonics;
