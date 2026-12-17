import PageContainer from "../components/PageContainer";
import Grid from "@mui/material/Grid";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import PageTitle from "../components/PageTitle";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import { SPACING } from "../layout/tokens";
import ImageGallery from "../components/ImageGallery";
import {
  currentResearchIntro,
  currentResearchAreas,
  currentResearchAreasNote,
  studiedSpecies,
  facilitiesIntro,
  facilities,
  facilityImages,
} from "../data/research";

export default function CurrentResearchPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Current Research"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Current Research" }]}
      />
      <ContentCard>
        <ContentSection paragraphs={[currentResearchIntro]} columns={{ xs: 1, lg: 2 }} />
      </ContentCard>

      <Grid container spacing={{ xs: 2, md: 5 }} sx={{ mb: SPACING.card.gap }}>
        <Grid item xs={12} md={6}>
          <ContentCard sx={{ height: "100%" }}>
            <Typography variant="h2" gutterBottom>
              Research Areas
            </Typography>
            <List dense sx={{ listStyleType: "disc", pl: 3 }}>
              {currentResearchAreas.map((area) => (
                <ListItem key={area} sx={{ display: "list-item", py: 0 }}>
                  <ListItemText primary={area} />
                </ListItem>
              ))}
            </List>
          </ContentCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <ContentCard sx={{ height: "100%" }}>
            <ContentSection paragraphs={[currentResearchAreasNote]} sx={{ mt: 0 }} />
            <List dense sx={{ listStyleType: "disc", pl: 3 }}>
              {studiedSpecies.map((species) => (
                <ListItem key={species} sx={{ display: "list-item", py: 0 }}>
                  <ListItemText primary={species} />
                </ListItem>
              ))}
            </List>
          </ContentCard>
        </Grid>
      </Grid>

      <ContentCard>
        <ContentSection heading="Facilities" paragraphs={[facilitiesIntro]} columns={{ xs: 1, lg: 2 }} />
      </ContentCard>
      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: SPACING.card.gap }}>
        {facilities.map((facility) => (
          <Grid item key={facility.title} xs={12} md={6} xl={4}>
            <ContentCard component="section" sx={{ height: "100%" }}>
              <Typography variant="h3" gutterBottom>
                {facility.title}
              </Typography>
              <Typography variant="body1" paragraph>
                {facility.description}
              </Typography>
            </ContentCard>
          </Grid>
        ))}
      </Grid>

      <ContentCard>
        <ImageGallery items={facilityImages} columns={{ xs: 1, sm: 2, md: 3, xl: 4 }} />
      </ContentCard>
    </PageContainer>
  );
}
