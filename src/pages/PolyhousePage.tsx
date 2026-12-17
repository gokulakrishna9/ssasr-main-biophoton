import Box from "@mui/material/Box";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import ImageGallery from "../components/ImageGallery";
import PageTitle from "../components/PageTitle";
import { polyhouse } from "../data/labPages";

export default function PolyhousePage() {
  return (
    <Box>
      <PageTitle
        title="Polyhouse Construction"
        breadcrumbs={[{ label: "Home", path: "/" }, { label: "Polyhouse Construction" }]}
      />
      <ContentCard>
        <ContentSection paragraphs={polyhouse.paragraphs} columns={{ xs: 1, lg: 2 }} />
        <ImageGallery items={[polyhouse.photo]} />
      </ContentCard>
    </Box>
  );
}
