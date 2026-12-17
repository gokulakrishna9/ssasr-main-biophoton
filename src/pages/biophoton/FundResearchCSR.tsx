import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';

const models = [
  { title: 'Sponsored projects', text: 'Fund a defined research project from start to reported outputs.' },
  { title: 'Equipment sponsorship', text: 'Provide specific instruments or infrastructure for SSASR laboratories.' },
  { title: 'Fellowships', text: 'Support researchers and scholars working within SSASR programmes.' },
];

const FundResearchCSR = () => (
  <PageShell
    title="CSR Partnerships"
    subtitle="Corporate partnerships in scientific research."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Fund Research' }, { label: 'CSR' }]}
  >
    <Typography variant="h5" component="h2" gutterBottom data-card-exempt="heading of a card list">Partnership models</Typography>
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 4 }}>
      {models.map((m) => (
        <Grid item key={m.title} xs={12} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="h3" color="text.secondary" gutterBottom>{m.title}</Typography>
              <Typography color="text.secondary">{m.text}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
    <ContentCard>
      <Typography variant="h5" component="h2" gutterBottom>Reporting and recognition</Typography>
      <Typography sx={{ mb: 4, maxWidth: 720 }}>
        Partners receive progress reporting on the work they support, and recognition appropriate
        to the partnership, agreed with SSASR in advance.
      </Typography>
    </ContentCard>
    <Alert severity="warning" sx={{ mb: 4 }}>
      Eligibility under Indian CSR rules must be confirmed with SSASR's legal and finance team.
    </Alert>
    <Stack direction="row">
      <CtaButton to="/biophoton/contact/funding-inquiry" label="Make a funding inquiry" />
    </Stack>
  </PageShell>
);

export default FundResearchCSR;
