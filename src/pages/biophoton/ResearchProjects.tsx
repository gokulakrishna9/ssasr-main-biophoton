import { Alert, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import PublicationCard from '../../components/biophoton/PublicationCard';
import publications from '../../data/biophoton/publications';

const patent = publications.find((p) => p.type === 'patent');

const ResearchProjects = () => (
  <PageShell title="Research Projects" subtitle="Current SSASR research programmes">
    <Stack spacing={4}>
      <Paper variant="outlined" component="section" sx={{ p: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>UPE and plant stress programme</Typography>
        <Typography variant="body1">
          This programme studies ultra-weak photon emission (UPE) as a potential optical indicator of stress in plants. Work on Arabidopsis thaliana uses photomultiplier tube (PMT) photon detection together with bandpass optical filters to characterise spectral changes in emission after mechanical injury. It is carried out at the SSASR Biophoton Research Lab.
        </Typography>
      </Paper>
      <Paper variant="outlined" component="section" sx={{ p: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>Thought-to-Speech</Typography>
        <Typography variant="body1">
          Principal Investigator: Prof. D. Hanumanth Rao Naidu. The project aims to build a communication system for locked-in patients based on ultra-weak photon emission from the human brain. It has resulted in a US patent and is ongoing.
        </Typography>
      </Paper>
      {patent && (
        <>
          <PublicationCard
            type={patent.type}
            title={patent.title}
            authors={patent.authors}
            year={patent.year}
            journal={patent.patentOffice}
            doi={patent.doi}
            abstract={patent.abstract}
          />
          {patent.verificationNote && (
            <Alert severity="warning">Patent number and date pending confirmation. {patent.verificationNote}</Alert>
          )}
        </>
      )}
    </Stack>
  </PageShell>
);

export default ResearchProjects;
