import Box from "@mui/material/Box";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import ImageGallery from "../components/ImageGallery";
import PageTitle from "../components/PageTitle";
import { plantElectrophysiology } from "../data/labPages";

export default function PlantElectrophysiologyPage() {
  return (
    <Box>
      <PageTitle
        title="Plant Electrophysiological Experiments"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Plant Electrophysiological Experiments" }]}
      />
      <ContentCard>
        <ContentSection paragraphs={plantElectrophysiology.paragraphs} columns={{ xs: 1, lg: 2 }} />
        <ImageGallery items={[plantElectrophysiology.photo]} />
      </ContentCard>
    </Box>
  );
}
