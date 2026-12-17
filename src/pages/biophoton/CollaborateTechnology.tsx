import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';

const CollaborateTechnology = () => (
  <PageShell
    title="Technology Collaboration"
    subtitle="Instrument development and prototype co-development"
    breadcrumbs={[{ label: 'Collaborate', to: '/biophoton/collaborate/academic' }, { label: 'Technology' }]}
  >
    <Stack spacing={4} useFlexGap>
      <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
        <Typography variant="body1">
          SSASR is interested in partners that develop detectors, imaging systems, and AI or signal-analysis software, and in co-developing laboratory prototypes for photon measurement.
        </Typography>
      </ContentCard>
      <Grid container spacing={SPACING.card.gap}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>What SSASR Can Offer</Typography>
              <Typography variant="body2" color="text.secondary">
                An in-house Biophoton Electrophysiology (BPE) Lab, operational since January 2018, with custom-built dark boxes, photomultiplier tubes and cryogenic CCD imaging. SSASR built it for INR 30,000, against an external quote of 100,000 Euros. Practical know-how in low-cost instrument construction and a plant research setting are also available.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>What SSASR Seeks</Typography>
              <Typography variant="body2" color="text.secondary">
                Detector and optics expertise, access to improved imaging hardware, algorithms for spectral and temporal analysis, and partners willing to test prototypes independently.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Propose a Technology Partnership" /></Box>
    </Stack>
  </PageShell>
);

export default CollaborateTechnology;
