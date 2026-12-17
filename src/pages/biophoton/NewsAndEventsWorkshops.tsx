import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import PageShell from "../../components/biophoton/PageShell";
import { SPACING } from "../../layout";
import BiophotonNewsCard from "../../components/biophoton/BiophotonNewsCard";
import news from "../../data/biophoton/news";

const NewsAndEventsWorkshops = () => {
  const list = news
    .filter((n) => n.type === "workshop")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return (
    <PageShell title="Workshops">
      {list.length === 0 ? (
        <Alert severity="info">No workshops are listed yet.</Alert>
      ) : (
        <Grid container spacing={SPACING.card.gap}>
          {list.map((item) => (
            <Grid item key={item.id} xs={12} md={6}>
              <BiophotonNewsCard
                title={item.title}
                date={item.date}
                summary={item.summary}
                type={item.type}
                image={item.image && item.image.copyrightCleared ? item.image : undefined}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </PageShell>
  );
};

export default NewsAndEventsWorkshops;
