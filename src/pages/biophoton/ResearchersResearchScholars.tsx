import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import PageShell from "../../components/biophoton/PageShell";
import { SPACING } from "../../layout";
import ResearcherCard from "../../components/biophoton/ResearcherCard";
import researchers from "../../data/biophoton/researchers";
import type { Researcher } from "../../data/biophoton/types";

const renderGrid = (list: Researcher[], emptyText: string) =>
  list.length === 0 ? (
    <Alert severity="info">{emptyText}</Alert>
  ) : (
    <Grid container spacing={SPACING.card.gap}>
      {list.map((r) => (
        <Grid item key={r.id} xs={12} sm={6} lg={4}>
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
  );

const ResearchersResearchScholars = () => {
  const scholars = researchers.filter((r) => r.category === "research-scholar");
  const collaborators = researchers.filter((r) => r.category === "academic-collaborator");
  return (
    <PageShell title="Research Scholars">
      <Stack spacing={5}>
        <Stack spacing={2} useFlexGap>
          <Typography variant="h5" component="h2" data-card-exempt="heading of a card list">
            Research Scholars
          </Typography>
          {renderGrid(scholars, "No research scholars are listed yet.")}
        </Stack>
        <Stack spacing={2} useFlexGap>
          <Typography variant="h5" component="h2" data-card-exempt="heading of a card list">
            Academic Collaborators
          </Typography>
          {renderGrid(collaborators, "No academic collaborators are listed yet.")}
        </Stack>
      </Stack>
    </PageShell>
  );
};

export default ResearchersResearchScholars;
