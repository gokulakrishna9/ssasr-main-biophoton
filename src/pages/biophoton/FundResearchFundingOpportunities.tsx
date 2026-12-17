import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import CtaButton from '../../components/biophoton/CtaButton';
import homeContent from '../../data/biophoton/homeContent';

const programmes = [
  { title: 'Advanced Instrumentation', text: 'Photon detectors, optical filters, imaging systems and spectroscopy.' },
  { title: 'UPE Imaging', text: 'Spatially resolved ultra-weak photon emission imaging.' },
  { title: 'AI for Biological Photonics', text: 'Machine learning for spectral classification and temporal analysis.' },
  { title: 'Plant Stress Diagnostics', text: 'Non-invasive optical approaches for plant stress research and precision agriculture.' },
  { title: 'Human Biophotonics', text: 'Fundamental investigation of human ultra-weak photon emission.' },
  { title: 'Integrated Omics Validation', text: 'Linking optical signatures with transcriptomics, metabolomics and oxidative stress markers.' },
];

const FundResearchFundingOpportunities = () => (
  <PageShell
    title="Funding Opportunities"
    subtitle="Priority research programmes seeking support."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Fund Research' }, { label: 'Funding Opportunities' }]}
  >
    <Typography variant="h5" component="h2" gutterBottom data-card-exempt="heading of a card list">Priority programmes</Typography>
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 6 }}>
      {programmes.map((p) => (
        <Grid item key={p.title} xs={12} sm={6} lg={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="h3" color="text.secondary" gutterBottom>{p.title}</Typography>
              <Typography color="text.secondary">{p.text}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>

    <Typography variant="h5" component="h2" gutterBottom data-card-exempt="heading of a card list">Funding tiers</Typography>
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 2 }}>
      {homeContent.fundingTiers.map((t) => (
        <Grid item key={t.range} xs={12} sm={6} lg={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="h3" color="primary" gutterBottom>{t.range}</Typography>
              <Typography color="text.secondary">{t.purpose}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
    <Alert severity="info" sx={{ mb: 4, '& .MuiAlert-message': { fontStyle: 'italic' } }}>
      {homeContent.fundingTiersNote}
    </Alert>

    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <CtaButton to="/biophoton/contact/funding-inquiry" label="Make a funding inquiry" />
      <CtaButton to="/biophoton/fund-research/sponsor-a-researcher" label="Sponsor a researcher" variant="outlined" />
    </Stack>
  </PageShell>
);

export default FundResearchFundingOpportunities;
