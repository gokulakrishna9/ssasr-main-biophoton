import { Button, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';

const ContactResearchCollaboration = () => (
  <PageShell
    title="Research Collaboration"
    subtitle="Work with SSASR on biophotonics and ultra-weak photon emission research."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }, { label: 'Research Collaboration' }]}
  >
    <ContentCard>
    <Stack spacing={3} sx={{ alignItems: "flex-start", maxWidth: 720 }}>
      <Typography>
        SSASR welcomes enquiries from universities, research institutes and industry partners
        interested in joint research, shared instrumentation, student exchange or technology
        development in biophotonics, biophysics, life sciences and computational science.
      </Typography>
      <Typography>
        Please email us and use the subject line <strong>Research Collaboration Enquiry</strong> so
        that your message reaches the right team. Briefly describe your organisation, the proposed
        research area and the kind of collaboration you have in mind.
      </Typography>
      <Button
        variant="contained"
        size="large"
        disableElevation
        href="mailto:info@ssasr.org?subject=Research%20Collaboration%20Enquiry"
      >
        Email info@ssasr.org
      </Button>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default ContactResearchCollaboration;
