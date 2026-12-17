import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import PageShell from "../../components/biophoton/PageShell";
import PublicationCard from "../../components/biophoton/PublicationCard";
import publications from "../../data/biophoton/publications";

const PublicationsReviews = () => {
  const list = publications.filter((p) => p.type === "review");
  return (
    <PageShell title="Reviews">
      {list.length === 0 ? (
        <Alert severity="info">No reviews are listed yet.</Alert>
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

export default PublicationsReviews;
