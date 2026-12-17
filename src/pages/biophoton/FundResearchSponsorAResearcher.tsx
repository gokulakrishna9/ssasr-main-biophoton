import { Card, CardContent, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';

const roles = [
  'PhD fellow',
  'Postdoctoral researcher',
  'Research assistant',
  'Instrumentation specialist',
  'Computational scientist',
];

const pageContents = [
  'Research problem',
  'Duration',
  'Funding requirement',
  'Expected outputs',
  'Progress',
];

const FundResearchSponsorAResearcher = () => (
  <PageShell
    title="Sponsor a Researcher"
    subtitle="Support the people who carry out SSASR research."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Fund Research' }, { label: 'Sponsor a Researcher' }]}
  >
    <ContentCard>
      <Typography sx={{ maxWidth: 720 }}>
        Sponsoring a researcher funds a defined role within an SSASR research programme. Funding
        requirements are agreed with SSASR for each role; no amounts are set on this page.
      </Typography>
    </ContentCard>
    <Grid container spacing={SPACING.card.gap} sx={{ mb: 4 }}>
      <Grid item xs={12} md={6}>
        <Card variant="outlined" sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" component="h2" color="text.secondary">Roles that can be sponsored</Typography>
            <List dense>
              {roles.map((r) => (
                <ListItem key={r}><ListItemText primary={r} /></ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card variant="outlined" sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" component="h2" color="text.secondary">What each sponsorship page would show</Typography>
            <List dense>
              {pageContents.map((c) => (
                <ListItem key={c}><ListItemText primary={c} /></ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
    <Stack direction="row">
      <CtaButton to="/biophoton/contact/funding-inquiry" label="Make a funding inquiry" />
    </Stack>
  </PageShell>
);

export default FundResearchSponsorAResearcher;
