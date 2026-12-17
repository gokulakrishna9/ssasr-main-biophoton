import { Link, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const doiUrl = 'https://doi.org/10.1007/s40626-025-00391-2';

const TechnologySpectroscopy = () => {
  return (
    <PageShell title="Spectroscopy" subtitle="Spectral characterisation of ultra-weak photon emission">
      <Stack spacing={3}>
        <EvidenceMaturityLabel level={3} />
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Spectral UPE characterisation</Typography>
          <Typography>
            Bandpass optical filters placed before a PMT detector let SSASR measure which wavelength ranges
            contribute to a sample's emission.
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Reference study</Typography>
          <Typography sx={{ mb: 2 }}>
            Chandra, A., Raghavan, R., Gouripeddi, P., &amp; Prasad, A. (2025). Ultra-weak photon emission as a
            physiological indicator of stress: A study of mechanical injury response in Arabidopsis using bandpass
            filters. <em>Theoretical and Experimental Plant Physiology</em>, 37(1), 45.
          </Typography>
          <Link href={doiUrl} target="_blank" rel="noopener noreferrer">
            DOI: 10.1007/s40626-025-00391-2
          </Link>
        </Paper>
      </Stack>
    </PageShell>
  );
};

export default TechnologySpectroscopy;
