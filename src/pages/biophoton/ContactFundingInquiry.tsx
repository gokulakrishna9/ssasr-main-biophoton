import { Button, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';

const ContactFundingInquiry = () => (
  <PageShell
    title="Funding Inquiry"
    subtitle="Support SSASR research programmes, equipment and researchers."
    breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }, { label: 'Funding Inquiry' }]}
  >
    <ContentCard>
    <Stack spacing={3} sx={{ alignItems: "flex-start", maxWidth: 720 }}>
      <Typography>
        Individuals, foundations, philanthropists and organisations interested in supporting
        SSASR research are invited to get in touch. Funding amounts shown on this website are
        illustrative, so please confirm actual requirements with SSASR before making a commitment.
      </Typography>
      <Typography>
        Please email us and use the subject line <strong>Funding Inquiry</strong>. Tell us which
        programme or area interests you and how you would like to contribute.
      </Typography>
      <Button
        variant="contained"
        size="large"
        disableElevation
        href="mailto:info@ssasr.org?subject=Funding%20Inquiry"
      >
        Email info@ssasr.org
      </Button>
    </Stack>
    </ContentCard>
  </PageShell>
);

export default ContactFundingInquiry;
