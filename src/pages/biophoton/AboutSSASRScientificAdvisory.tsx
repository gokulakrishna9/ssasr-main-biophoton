import { Grid } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ResearcherCard from '../../components/biophoton/ResearcherCard';
import researchers from '../../data/biophoton/researchers';

const advisors = researchers.filter((r) => r.category === 'international-collaborator');

const AboutSSASRScientificAdvisory = () => (
  <PageShell title="Scientific Advisory" subtitle="International collaborators supporting SSASR research">
    <Grid container spacing={SPACING.card.gap}>
      {advisors.map((r) => (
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

export default AboutSSASRScientificAdvisory;
