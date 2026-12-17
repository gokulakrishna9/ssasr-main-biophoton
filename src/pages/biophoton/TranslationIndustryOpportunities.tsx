import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import CtaButton from '../../components/biophoton/CtaButton';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';
import ContentCard from '../../components/ContentCard';

const areas = [
  'Detector and optics development',
  'Imaging hardware and instrument engineering',
  'Signal analysis and AI software',
  'Independent testing of prototypes',
  'Agricultural and technology research partnerships',
];

const TranslationIndustryOpportunities = () => (
  <PageShell
    title="Industry Opportunities"
    subtitle="Where partners could contribute"
    breadcrumbs={[{ label: 'Translation', to: '/biophoton/translation/technology-pipeline' }, { label: 'Industry Opportunities' }]}
  >
    <Stack spacing={3}>
      <Box><EvidenceMaturityLabel level={1} /></Box>
      <ContentCard>
        <Stack spacing={3}>
          <Alert severity="info">
            SSASR makes no commercial claims. These are areas where partners could contribute to research and development.
          </Alert>
          <Box component="ul" sx={{ pl: 3, m: 0 }}>
            {areas.map((a) => (
              <Typography component="li" variant="body1" key={a} sx={{ mb: 0.5 }}>{a}</Typography>
            ))}
          </Box>
          <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Get in Touch" /></Box>
        </Stack>
      </ContentCard>
    </Stack>
  </PageShell>
);

export default TranslationIndustryOpportunities;
