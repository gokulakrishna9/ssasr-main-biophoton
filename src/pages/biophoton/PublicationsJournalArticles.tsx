import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import PageShell from "../../components/biophoton/PageShell";
import PublicationCard from "../../components/biophoton/PublicationCard";
import publications from "../../data/biophoton/publications";

const PublicationsJournalArticles = () => {
  const list = publications.filter((p) => p.type === "journal-article");
  return (
    <PageShell title="Journal Articles">
      {list.length === 0 ? (
        <Alert severity="info">No journal articles are listed yet.</Alert>
      ) : (
        <Stack spacing={2}>
          {list.map((p) => (
            <PublicationCard
              key={p.id}
              title={p.title}
              authors={p.authors}
              year={p.year}
              journal={p.journal}
              doi={p.doi}
              type={p.type}
              abstract={p.abstract}
            />
          ))}
        </Stack>
      )}
    </PageShell>
  );
};

export default PublicationsJournalArticles;
