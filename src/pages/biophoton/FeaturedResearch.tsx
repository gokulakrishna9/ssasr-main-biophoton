import { Box, Grid, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import { SPACING } from '../../layout';
import PublicationCard from '../../components/biophoton/PublicationCard';
import publications from '../../data/biophoton/publications';

const pub = publications.find((p) => p.id === 'chandra-2025-arabidopsis');

const notes = [
  { heading: 'What was demonstrated', text: 'Spectral ultra-weak photon emission in Arabidopsis thaliana changed measurably after mechanical injury, as recorded with a PMT detector and bandpass filters.' },
  { heading: 'Limitation', text: 'The study measures optical emission. It does not by itself establish the biological mechanisms behind the spectral changes.' },
  { heading: 'Next step', text: 'Further biological validation is required, for example by linking UPE signatures with molecular and oxidative-stress measurements.' },
];

const FeaturedResearch = () => {
  if (!pub) return <PageShell title="Featured Research" subtitle="Publication not available" />;
  const showAbstractImage = pub.graphicalAbstract?.copyrightCleared;
  const showLeaf = pub.leafUpeImage?.copyrightCleared === true;
  return (
    <PageShell title="Featured Research" subtitle="2025 study of ultra-weak photon emission in Arabidopsis">
      <Stack spacing={3} useFlexGap>
        <Grid container spacing={3} alignItems="flex-start">
          <Grid item xs={12} md={6}>
        <PublicationCard
          type={pub.type}
          title={pub.title}
          authors={pub.authors}
          year={pub.year}
          journal={pub.journal}
          doi={pub.doi}
          abstract={pub.abstract}
        />
          </Grid>
          <Grid item xs={12} md={6}>
            {(showAbstractImage || showLeaf) && (
              <ContentCard>
                <Stack spacing={3}>
        {showAbstractImage && (
          <Box component="img" src={pub.graphicalAbstract?.src} alt={pub.graphicalAbstract?.alt} sx={{ maxWidth: '100%', height: 'auto', borderRadius: 1 }} />
        )}
        {showLeaf && (
          <Box component="img" src={pub.leafUpeImage?.src} alt={pub.leafUpeImage?.alt} sx={{ maxWidth: '100%', height: 'auto', borderRadius: 1 }} />
        )}
                </Stack>
              </ContentCard>
            )}
          </Grid>
        </Grid>
        <Grid container spacing={SPACING.card.gap}>
          {notes.map((n) => (
            <Grid item key={n.heading} xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" component="h2" color="text.secondary" gutterBottom>{n.heading}</Typography>
                <Typography variant="body2">{n.text}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </PageShell>
  );
};

export default FeaturedResearch;
