import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import PageShell from "../../components/biophoton/PageShell";
import { SPACING } from "../../layout";
import ResearcherCard from "../../components/biophoton/ResearcherCard";
import researchers from "../../data/biophoton/researchers";

const ResearchersScientists = () => {
  const list = researchers.filter((r) => r.category === "ssasr-scientific-team");
  return (
    <PageShell title="Scientists" subtitle="SSASR Scientific Team">
      {list.length === 0 ? (
        <Alert severity="info">No scientists are listed yet.</Alert>
      ) : (
        <Grid container spacing={SPACING.card.gap}>
          {list.map((r) => (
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
      )}
    </PageShell>
  );
};

export default ResearchersScientists;
