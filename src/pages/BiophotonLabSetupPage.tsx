import Grid from "@mui/material/Grid";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import ImageGallery from "../components/ImageGallery";
import PageContainer from "../components/PageContainer";
import PageTitle from "../components/PageTitle";
import { biophotonLab } from "../data/labPages";

const PHOTO_COLUMNS = { xs: 1, sm: 2 } as const;

export default function BiophotonLabSetupPage() {
  return (
    <PageContainer>
      <PageTitle
        title="Biophoton Research and BPE Lab Setup"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Biophoton Research and BPE Lab Setup" }]}
      />
      <Grid container spacing={{ xs: 2, md: 5 }}>
        {biophotonLab.visits.map((visit, i) => (
          <Grid item key={`visit-${i}`} xs={12} md={6}>
            <ContentCard sx={{ height: "100%" }}>
              <ContentSection
                heading={visit.location}
                paragraphs={[`Date: ${visit.date}`, `Purpose: ${visit.purpose}`]}
                sx={{ mt: 0 }}
              />
              <ImageGallery items={visit.photos} columns={PHOTO_COLUMNS} />
            </ContentCard>
          </Grid>
        ))}
        {biophotonLab.setupItems.map((item, i) => (
          <Grid item key={`setup-${i}`} xs={12} md={6}>
            <ContentCard sx={{ height: "100%" }}>
              <ContentSection heading={item.title} paragraphs={[item.description]} sx={{ mt: 0 }} />
              <ImageGallery items={item.photos} columns={PHOTO_COLUMNS} />
            </ContentCard>
          </Grid>
        ))}
      </Grid>
    </PageContainer>
  );
}
