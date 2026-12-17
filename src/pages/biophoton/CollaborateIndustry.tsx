import { Alert, Box, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import CtaButton from '../../components/biophoton/CtaButton';
import homeContent from '../../data/biophoton/homeContent';

const CollaborateIndustry = () => (
  <PageShell
    title="Industry Collaboration"
    subtitle="Possible future pathways for joint development and licensing"
    breadcrumbs={[{ label: 'Collaborate', to: '/biophoton/collaborate/academic' }, { label: 'Industry' }]}
  >
    <ContentCard>
    <Stack spacing={4}>
      <Typography variant="body1">
        Joint development and technology licensing are possible future pathways once SSASR technologies have been validated. SSASR is open to early conversations with industry partners who wish to follow or support the research.
      </Typography>
      <Alert severity="info">
        SSASR is at an early stage of the research-to-translation pipeline. No product or licensable technology is currently offered.
      </Alert>
      <Box>
        <Typography variant="h5" gutterBottom>Research-to-Translation Pipeline</Typography>
        <Box component="ol" sx={{ pl: 3, m: 0 }}>
          {homeContent.technologyPipelineSteps.map((step) => (
            <Typography component="li" variant="body1" key={step} sx={{ mb: 0.5 }}>{step}</Typography>
          ))}
        </Box>
      </Box>
      <Box><CtaButton to="/biophoton/contact/research-collaboration" label="Start a Conversation" /></Box>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default CollaborateIndustry;
