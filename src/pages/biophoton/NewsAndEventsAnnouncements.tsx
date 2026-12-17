import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import PageShell from "../../components/biophoton/PageShell";
import { SPACING } from "../../layout";
import ContentCard from "../../components/ContentCard";
import BiophotonNewsCard from "../../components/biophoton/BiophotonNewsCard";
import news from "../../data/biophoton/news";

const NewsAndEventsAnnouncements = () => {
  // Shows the full news list so the 2024 webinar, 2026 MOU and 2025 publication all appear.
  const list = [...news].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return (
    <PageShell title="Announcements">
      <Stack spacing={3} useFlexGap>
        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography variant="body1">
            Latest announcements, publications and events
          </Typography>
        </ContentCard>
        {list.length === 0 ? (
          <Alert severity="info">No announcements are listed yet.</Alert>
        ) : (
          <Grid container spacing={SPACING.card.gap}>
            {list.map((item) => (
              <Grid item key={item.id} xs={12} sm={6} lg={4}>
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
      </Stack>
    </PageShell>
  );
};

export default NewsAndEventsAnnouncements;
