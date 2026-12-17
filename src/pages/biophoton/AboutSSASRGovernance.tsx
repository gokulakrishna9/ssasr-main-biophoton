import { Alert, Grid } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ResearcherCard from '../../components/biophoton/ResearcherCard';
import researchers from '../../data/biophoton/researchers';

const leaders = researchers.filter((r) => r.category === 'ssasr-leadership');

const AboutSSASRGovernance = () => (
  <PageShell title="Governance" subtitle="SSASR leadership">
    <Alert severity="info" sx={{ mb: 3 }}>
      This page lists SSASR leadership. It is not a complete membership register.
    </Alert>
    <Grid container spacing={SPACING.card.gap}>
      {leaders.map((r) => (
        <Grid item key={r.id} xs={12} md={6}>
          <ResearcherCard
            name={r.name}
            role={r.role}
            affiliation={r.affiliation}
            photo={r.photo}
            bio={r.bio}
            orcid={r.orcid}
            email={r.email}
            verificationNote={r.verificationNote}
          />
        </Grid>
      ))}
    </Grid>
  </PageShell>
);

export default AboutSSASRGovernance;
