import { Box, Grid, Paper, Stack, Typography, List, ListItem, ListItemText } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';

const directions = [
  'Indicator of cellular metabolism and oxidative stress',
  'Plant stress monitoring',
  'Thought-to-Speech research: communication systems for locked-in patients using UPE from the human brain',
];

const TechnologyUPE = () => {
  return (
    <PageShell title="Ultra-Weak Photon Emission (UPE)" subtitle="Spontaneous light emitted by living organisms">
      <Stack spacing={3} useFlexGap>
        <EvidenceMaturityLabel level={3} />
        <Grid container spacing={3} alignItems="flex-start">
        <Grid item xs={12} md={6}>
        <Stack spacing={3}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>What is UPE?</Typography>
          <Typography sx={{ mb: 2 }}>
            Ultra-weak photon emission (UPE), also called biophotons, is the spontaneous emission of extremely weak
            light from living organisms, at fewer than 1000 photons per second per square centimetre.
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>Origin</Typography>
          <Typography>
            UPE is driven mainly by oxidative metabolism and reactive oxygen species (ROS).
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary">Research directions</Typography>
          <List>
            {directions.map((d) => (
              <ListItem key={d}><ListItemText primary={d} /></ListItem>
            ))}
          </List>
        </Paper>
        </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
        <ContentCard>
        <Box component="figure" sx={{ m: 0 }}>
          <Box
            component="img"
            src="/ssasr-images/2603/ChatGPT Image Mar 26, 2026, 09_08_22 AM.png"
            alt="Infographic titled What is Ultraweak Photon Emission, showing its definition, origin in reactive oxygen species and oxidative stress, and emerging research applications"
            sx={{ maxWidth: '100%', maxHeight: 640, objectFit: 'contain', height: 'auto', display: 'block', mx: 'auto' }}
          />
          <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
            AI-generated explanatory graphic. Applications are still emerging; further validation is needed.
          </Typography>
        </Box>
        </ContentCard>
        </Grid>
        </Grid>
      </Stack>
    </PageShell>
  );
};

export default TechnologyUPE;
