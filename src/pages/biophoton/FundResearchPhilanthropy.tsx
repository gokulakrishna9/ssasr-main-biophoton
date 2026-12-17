import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import CtaButton from '../../components/biophoton/CtaButton';

const areas = [
  'Fundamental biophysics',
  'Advanced instrumentation',
  'Young researchers',
  'Plant science',
  'Biomedical research',
  'Environmental science',
  'Open scientific infrastructure',
];

const FundResearchPhilanthropy = () => (
  <PageShell
    title="Philanthropy"
    subtitle="Individual and foundation support for scientific research."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Fund Research' }, { label: 'Philanthropy' }]}
  >
    <Typography variant="h5" component="h2" gutterBottom data-card-exempt="heading of a card list">Areas of support</Typography>
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 4 }}>
      {areas.map((a) => (
        <Grid item key={a} xs={12} sm={6} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="h3" color="text.secondary">{a}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
    <Alert severity="info" sx={{ mb: 4 }}>
      Amounts shown elsewhere on this website are indicative. Please confirm actual requirements
      with SSASR.
    </Alert>
    <Stack direction="row">
      <CtaButton to="/biophoton/contact/funding-inquiry" label="Make a funding inquiry" />
    </Stack>
  </PageShell>
);

export default FundResearchPhilanthropy;
