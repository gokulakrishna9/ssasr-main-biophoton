import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import PageContainer from "../components/PageContainer";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router-dom";
import HeroCarousel from "../components/HeroCarousel";
import ContentCard from "../components/ContentCard";
import ContentSection from "../components/ContentSection";
import Quotation from "../components/Quotation";
import NewsCard from "../components/NewsCard";
import SectionTitle from "../components/SectionTitle";
import ImageGallery from "../components/ImageGallery";
import VideoPlayer from "../components/VideoPlayer";
import { heroSlides, quotes, welcomeText, welcomeTitle, welcomeImage } from "../data/home";
import { newsEntries } from "../data/news";
import { galleryItems } from "../data/gallery";
import { videos } from "../data/videos";
import { SPACING } from "../layout";

const GALLERY_TEASER_COUNT = 3;

const researchLinks = [
  { title: "Research Projects", description: "Ongoing projects supported by the society.", to: "/research-projects" },
  { title: "Current Research", description: "Biophoton research and laboratory setup.", to: "/current-research" },
  { title: "Publications", description: "Patents, papers and other publications.", to: "/publications" },
];

export default function HomePage() {
  const teaserItems = galleryItems.slice(0, GALLERY_TEASER_COUNT);
  const teaserVideo = videos[0];

  return (
    <Box>
      <HeroCarousel slides={heroSlides} />
      <PageContainer sx={{ py: 3 }}>
        <Typography variant="h1" gutterBottom sx={{ overflowWrap: "break-word" }}>
          {welcomeTitle}
        </Typography>
        <ContentCard>
          <Box>
            <Grid container spacing={3} alignItems="flex-start">
              <Grid item xs={12} md={8}>
                <ContentSection paragraphs={welcomeText} />
                <Button component={RouterLink} to="/about" variant="contained">
                  Read more about us
                </Button>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box
                  component="img"
                  src={welcomeImage.src}
                  alt={welcomeImage.alt}
                  sx={{ width: "100%", maxWidth: "100%", height: "auto", maxHeight: { md: 300 }, objectFit: "cover", display: "block" }}
                />
                {welcomeImage.caption && (
                  <Typography variant="caption" color="text.secondary">
                    {welcomeImage.caption}
                  </Typography>
                )}
              </Grid>
            </Grid>
          </Box>
        </ContentCard>

        {quotes.length > 0 && (
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {quotes.map((q, i) => (
              <Grid item xs={12} md={quotes.length > 1 ? 6 : 12} key={i}>
                <ContentCard>
                  <Quotation text={q.text} attribution={q.attribution} />
                </ContentCard>
              </Grid>
            ))}
          </Grid>
        )}

        <Grid container spacing={{ xs: 2, lg: 5 }} sx={{ mt: 1 }}>
          <Grid item xs={12} lg={5}>
        {newsEntries.length > 0 && (
          <Box component="section" sx={{ mb: 4 }}>
            <Box data-card-exempt="heading of a card list">
              <SectionTitle>News and Events</SectionTitle>
            </Box>
            <Box
              component="ul"
              data-card-exempt="list of cards"
              sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: SPACING.card.gap }}
            >
              {newsEntries.map((n, i) => (
                <Box component="li" key={i} data-testid="news-item">
                  <NewsCard title={n.title} excerpt={n.excerpt} link={n.link} date={n.date} />
                </Box>
              ))}
            </Box>
          </Box>
        )}

          </Grid>
          <Grid item xs={12} lg={7}>
        <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
        <ContentCard component="section">
          <SectionTitle>Photo Gallery</SectionTitle>
          <ImageGallery items={teaserItems} columns={{ xs: 1, sm: 3 }} />
          <Button component={RouterLink} to="/gallery" sx={{ mt: 1 }}>
            View all photos
          </Button>
        </ContentCard>

        </Grid>
        <Grid item xs={12} md={6}>
        {teaserVideo && (
          <ContentCard component="section">
            <Typography variant="h2" gutterBottom>
              Videos
            </Typography>
            <VideoPlayer src={teaserVideo.src} title={teaserVideo.title} />
            <Button component={RouterLink} to="/gallery">
              View all videos
            </Button>
          </ContentCard>
        )}
        </Grid>
        </Grid>
          </Grid>
        </Grid>
      </PageContainer>

      <Box
        component="section"
        aria-label="Research links"
        data-testid="research-links"
        data-card-exempt="band behind cards"
        sx={{ bgcolor: "background.default", py: "55px" }}
      >
        <PageContainer>
          <Grid container spacing={SPACING.card.gap}>
            {researchLinks.map((r) => (
              <Grid item xs={12} md={4} key={r.to}>
                <ContentCard>
                <Typography
                  component={RouterLink}
                  to={r.to}
                  sx={{
                    display: "block",
                    fontWeight: 700,
                    fontSize: "1.0625rem",
                    color: "text.secondary",
                    textDecoration: "none",
                    mb: "5px",
                    "&:hover": { color: "primary.main" },
                  }}
                >
                  {r.title}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.primary" }}>
                  {r.description}
                </Typography>
                </ContentCard>
              </Grid>
            ))}
          </Grid>
        </PageContainer>
      </Box>
    </Box>
  );
}
