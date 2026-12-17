import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';
import ContentCard from '../../components/ContentCard';

const plan = [
  { title: 'Biological Validation', text: 'Compare UPE signals with physiological measurements in controlled plant experiments.' },
  { title: 'Biochemical Validation', text: 'Relate emission to oxidative-stress markers and reactive oxygen species assays.' },
  { title: 'Molecular Validation', text: 'Connect UPE signatures with transcriptomic and related molecular data.' },
  { title: 'Independent Replication', text: 'Repeat key measurements on different systems and in other laboratories, including partner groups.' },
];

const TranslationValidation = () => (
  <PageShell
    title="Validation"
    subtitle="Validation plan"
    breadcrumbs={[{ label: 'Translation', to: '/biophoton/translation/technology-pipeline' }, { label: 'Validation' }]}
  >
    <Stack spacing={3} useFlexGap>
      <Box><EvidenceMaturityLabel level={3} /></Box>
      <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
        <Typography variant="body1">
          This is a plan, not a record of completed validation. Each step must be completed and documented before a technology is described as validated.
        </Typography>
      </ContentCard>
      <Grid container spacing={SPACING.card.gap}>
        {plan.map((p) => (
          <Grid item key={p.title} xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>{p.title}</Typography>
                <Typography variant="body2" color="text.secondary">{p.text}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  </PageShell>
);

export default TranslationValidation;
