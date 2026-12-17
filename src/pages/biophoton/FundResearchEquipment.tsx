import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import CtaButton from '../../components/biophoton/CtaButton';

const equipment = [
  'Photomultiplier detectors',
  'EM-CCD / scientific CCD imaging systems',
  'Optical filters',
  'Spectrometers',
  'Integrating-sphere systems',
  'Dark chambers',
  'Environmental control systems',
  'Computational workstations and GPU infrastructure',
  'Data storage',
];

const FundResearchEquipment = () => (
  <PageShell
    title="Equipment"
    subtitle="Priority equipment for SSASR research."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Fund Research' }, { label: 'Equipment' }]}
  >
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 4 }}>
      {equipment.map((item) => (
        <Grid item key={item} xs={12} sm={6} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="h2" color="text.secondary">{item}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
    <Alert severity="info" sx={{ mb: 4 }}>
      Costs and funding gaps will be published once SSASR approves an equipment plan.
    </Alert>
    <Stack direction="row">
      <CtaButton to="/biophoton/contact/funding-inquiry" label="Make a funding inquiry" />
    </Stack>
  </PageShell>
);

export default FundResearchEquipment;
