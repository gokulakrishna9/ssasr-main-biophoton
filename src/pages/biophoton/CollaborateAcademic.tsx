import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';
import news from '../../data/biophoton/news';

const opportunities = [
  { title: 'Joint Research', text: 'Co-designed studies in biophotonics, ultra-weak photon emission (UPE), plant stress and computational analysis.' },
  { title: 'Student and Researcher Exchange', text: 'Visits and training stays that let scholars work in partner and SSASR laboratories.' },
  { title: 'Shared Facilities', text: 'Access to the BPE Lab at Muddenahalli and to partner instrumentation, by arrangement.' },
];

const CollaborateAcademic = () => {
  const mou = news.find((n) => n.id === 'palacky-mou-2026');
  const img = mou && mou.image && mou.image.copyrightCleared === true ? mou.image : null;
  return (
    <PageShell
      title="Academic Collaboration"
      subtitle="Partnering with universities and research institutes"
      breadcrumbs={[{ label: 'Collaborate', to: '/biophoton/collaborate/academic' }, { label: 'Academic' }]}
    >
      <Stack spacing={5} useFlexGap>
        <Grid container spacing={SPACING.card.gap}>
          {opportunities.map((o) => (
            <Grid item key={o.title} xs={12} sm={6} lg={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>{o.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{o.text}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography variant="h5" gutterBottom>Example: Palacký University Olomouc</Typography>
          <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
            <Grid item xs={12} md={img ? 7 : 12}>
              <Stack spacing={2}>
                <Typography variant="body1">
                  In March 2026, SSASR and Sri Sathya Sai University for Human Excellence formalised a research collaboration with Palacký University Olomouc, Czech Republic, through a Memorandum of Understanding and Letters of Intent.
                </Typography>
                <Typography variant="body1">
                  Between June and August 2026, an SSASR doctoral scholar carried out a research visit to Palacký University, working in its plant UPE and imaging laboratories.
                </Typography>
              </Stack>
            </Grid>
            {img && (
              <Grid item xs={12} md={5}>
                <Box component="img" src={img.src} alt={img.alt} sx={{ width: '100%', borderRadius: 1 }} />
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>{img.alt}</Typography>
              </Grid>
            )}
          </Grid>
        </ContentCard>

        <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Discuss an Academic Collaboration" /></Box>
      </Stack>
    </PageShell>
  );
};

export default CollaborateAcademic;
