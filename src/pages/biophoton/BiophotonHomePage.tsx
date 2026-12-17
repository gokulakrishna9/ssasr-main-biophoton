import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Link,
  Step,
  StepLabel,
  Stepper,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme, type Theme } from '@mui/material/styles';
import { SPACING } from '../../layout';
import homeContent from '../../data/biophoton/homeContent';
import researchAreas from '../../data/biophoton/researchAreas';
import publications from '../../data/biophoton/publications';
import facilities from '../../data/biophoton/facilities';
import SectionHeading from '../../components/biophoton/SectionHeading';
import ResearchCard from '../../components/biophoton/ResearchCard';
import CtaButton from '../../components/biophoton/CtaButton';
import EmblaCarousel from '../../components/biophoton/EmblaCarousel';
import PageContainer from '../../components/PageContainer';
import ContentCard from '../../components/ContentCard';

const PIPELINE_DISCLAIMER =
  'Stages describe the research pathway; they do not imply that any technology has reached translation.';

const heroSecondarySx = {
  color: 'common.white',
  borderColor: (t: Theme) => alpha(t.palette.common.white, 0.7),
  '&:hover': {
    borderColor: 'common.white',
    backgroundColor: (t: Theme) => alpha(t.palette.common.white, 0.12),
  },
};

// xl spacing is tightened (py 2 -> 1) to pay for the card padding and borders.
const sectionSx = { py: { xs: 4, md: 6, xl: 0.5 } };
const headingSx = { mb: { xs: 3, xl: 2 } };
const cardHeadingSx = { mb: { xs: 3, xl: 1 } };

const BiophotonHomePage = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const isXl = useMediaQuery(theme.breakpoints.up('xl'));

  const {
    heroHeadline,
    heroSubheadline,
    heroSupportingCopy,
    primaryCta,
    secondaryCtaList,
    heroCarouselImages,
    institutionalStatement,
    technologyPipelineSteps,
    fundingPanelHeading,
    fundingPanelCopy,
    fundingTiers,
    fundingTiersNote,
    contactInfo,
  } = homeContent;

  const featuredPub = publications.find(
    (p) => p.type === 'journal-article' && p.year === 2025,
  );
  const facility = facilities.find((f) => f.id === 'bpe-lab');
  const facilityImage = facility?.images?.[0];

  return (
    <Box component="main" sx={{ overflowX: 'hidden', width: '100%' }}>
      {/* 1. Hero */}
      <Box
        data-card-exempt="hero band"
        sx={{
          width: '100%',
          color: 'common.white',
          py: { xs: 6, md: 10, xl: 2 },
          background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
        }}
      >
        <PageContainer sx={{ display: { xl: 'grid' }, gridTemplateColumns: { xl: '1fr 1fr' }, columnGap: { xl: 8 }, alignItems: { xl: 'center' } }}>
          <Box>
          <Typography variant="h3" component="h1" fontWeight={700} gutterBottom>
            {heroHeadline}
          </Typography>
          <Typography variant="h5" component="p" gutterBottom sx={{ opacity: 0.95 }}>
            {heroSubheadline}
          </Typography>
          </Box>
          <Box>
          <Typography variant="body1" sx={{ maxWidth: 800, mb: 3 }}>
            {heroSupportingCopy}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <CtaButton
              label={primaryCta.label}
              to={primaryCta.to}
              color="secondary"
            />
            {secondaryCtaList.map((cta) => (
              <Box key={cta.to} sx={{ '& .MuiButton-root': heroSecondarySx }}>
                <CtaButton label={cta.label} to={cta.to} variant="outlined" color="inherit" />
              </Box>
            ))}
          </Box>
          </Box>
        </PageContainer>
      </Box>

      {/* 2. Carousel */}
      <PageContainer>
        <EmblaCarousel
          images={heroCarouselImages.map((img) => img.src)}
          alt="SSASR biophoton research"
          sx={{ paddingBlock: { xs: 6, xl: 0 } }}
          {...(isXl ? { slideBasis: '20%' } : {})}
        />
      </PageContainer>

      {/* 3. Institutional statement */}
      <PageContainer sx={sectionSx}>
        <ContentCard dense>
          <SectionHeading title="About SSASR" sx={cardHeadingSx} />
          <Typography variant="body1" sx={{ maxWidth: { xs: 900, xl: 'none' }, columnCount: { xl: 2 }, columnGap: { xl: 6 } }}>
            {institutionalStatement}
          </Typography>
        </ContentCard>
      </PageContainer>

      {/* 4. Research Pillars */}
      <PageContainer sx={sectionSx}>
        <Box data-card-exempt="heading of a card list">
          <SectionHeading title="Research Pillars" sx={headingSx} />
        </Box>
        <Grid container spacing={SPACING.card.gap}>
          {researchAreas.map((area) => {
            const image = area.image?.copyrightCleared === true ? area.image : undefined;
            return (
              <Grid item key={area.id} xs={12} sm={6} md={4} xl={2}>
                <ResearchCard
                  sx={{ '& .MuiCardMedia-root': { height: { xs: 180, xl: 100 } } }}
                  title={area.title}
                  description={area.description}
                  {...(image ? { image: image.src, imageAlt: image.alt } : {})}
                />
              </Grid>
            );
          })}
        </Grid>
      </PageContainer>

      {/* 5. Technology Pipeline */}
      <PageContainer sx={sectionSx}>
        <ContentCard dense>
          <SectionHeading title="Technology Pipeline" sx={cardHeadingSx} />
          <Stepper
            alternativeLabel={!isXs}
            orientation={isXs ? 'vertical' : 'horizontal'}
            sx={{ mb: 2 }}
          >
            {technologyPipelineSteps.map((step) => (
              <Step key={step}>
                <StepLabel>{step}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Typography variant="caption" color="text.secondary" component="p" sx={{ fontSize: { xs: '14px', md: '0.8125rem' } }}>
            {PIPELINE_DISCLAIMER}
          </Typography>
        </ContentCard>
      </PageContainer>

      {/* 6 and 7. Featured Research and Facilities, side by side at lg */}
      <PageContainer sx={sectionSx}>
        <Grid container spacing={{ xs: 4, lg: 5 }}>
      {featuredPub && (
        <Grid item xs={12} lg={6}>
          <Box data-card-exempt="heading of a card list">
            <SectionHeading title="Featured Research" sx={headingSx} />
          </Box>
          <Card sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
            {featuredPub.graphicalAbstract?.copyrightCleared === true && (
              <CardMedia
                component="img"
                image={featuredPub.graphicalAbstract.src}
                alt={featuredPub.graphicalAbstract.alt}
                sx={{ width: { xs: '100%', md: '40%', lg: '30%' }, objectFit: 'contain', maxHeight: { xs: 360, lg: 240 } }}
              />
            )}
            <CardContent sx={{ flex: 1, '&:last-child': { pb: { lg: 2 } } }}>
              <Typography variant="h6" component="h3" color="text.secondary" fontWeight={600} gutterBottom sx={{ fontSize: { lg: '1rem' } }}>
                {featuredPub.title}
              </Typography>
              <Typography variant="body2" gutterBottom>
                {featuredPub.authors}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {featuredPub.journal}, {featuredPub.year}
              </Typography>
              <Link
                href={`https://doi.org/${featuredPub.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'inline-block', mb: 2, wordBreak: 'break-all' }}
              >
                {`https://doi.org/${featuredPub.doi}`}
              </Link>
              <Box>
                <CtaButton label="Read more" to="/biophoton/research/featured-research" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      )}

      {facility && (
        <Grid item xs={12} lg={6}>
          <Box data-card-exempt="heading of a card list">
            <SectionHeading title="Facilities" sx={headingSx} />
          </Box>
          <Card sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
            {facilityImage?.copyrightCleared === true && (
              <CardMedia
                component="img"
                image={facilityImage.src}
                alt={facilityImage.alt}
                sx={{ width: { xs: '100%', md: '40%', lg: '30%' }, objectFit: 'cover', maxHeight: { xs: 360, lg: 240 } }}
              />
            )}
            <CardContent sx={{ flex: 1, '&:last-child': { pb: { lg: 2 } } }}>
              <Typography variant="h6" component="h3" color="text.secondary" fontWeight={600} gutterBottom sx={{ fontSize: { lg: '1rem' } }}>
                {facility.name}
              </Typography>
              <Typography variant="body2" gutterBottom>
                {facility.description}
              </Typography>
              {facility.operationalSince && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {`Operational since ${facility.operationalSince}`}
                </Typography>
              )}
              <Box>
                <CtaButton label="Explore the facility" to="/biophoton/facilities/upe-facility" />
              </Box>
            </CardContent>
          </Card>
          {facilityImage?.copyrightCleared === true && (
            <Typography data-card-exempt="caption of the facility card" variant="caption" color="text.secondary" component="p" sx={{ mt: 1, fontSize: { xs: '14px', md: '0.8125rem' } }}>
              {facilityImage.alt}
            </Typography>
          )}
        </Grid>
      )}
        </Grid>
      </PageContainer>

      {/* 8. Funding panel */}
      <Box data-card-exempt="band behind cards" sx={{ bgcolor: 'background.default', ...sectionSx }}>
        <PageContainer>
          <Box
            sx={{
              display: { xl: 'grid' },
              gridTemplateColumns: { xl: '3fr 9fr' },
              columnGap: { xl: 5 },
              alignItems: { xl: 'start' },
            }}
          >
          <ContentCard dense sx={{ gridColumn: { xl: 1 } }}>
            <SectionHeading title={fundingPanelHeading} sx={cardHeadingSx} />
            <Typography variant="body1" sx={{ maxWidth: 900, mb: 3 }}>
              {fundingPanelCopy}
            </Typography>
            <Typography
              variant="caption"
              component="p"
              color="text.secondary"
              sx={{ fontSize: { xs: '14px', md: '0.8125rem' }, fontStyle: 'italic', mb: 3 }}
            >
              {fundingTiersNote}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <CtaButton label="Funding opportunities" to="/biophoton/fund-research/funding-opportunities" />
              <CtaButton
                label="Funding inquiry"
                to="/biophoton/contact/funding-inquiry"
                variant="outlined"
              />
            </Box>
          </ContentCard>
          <Grid container spacing={SPACING.card.gap} sx={{ mb: 2, gridColumn: { xl: 2 }, alignContent: { xl: 'start' }, width: { xl: 'auto' } }}>
            {fundingTiers.map((tier) => (
              <Grid item key={tier.range} xs={12} sm={6} md={4} xl={2.4}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} color="primary">
                      {tier.range}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {tier.purpose}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          </Box>
        </PageContainer>
      </Box>

      {/* 9. Contact strip */}
      <Box data-card-exempt="contact strip" sx={{ bgcolor: 'primary.dark', color: 'common.white', py: { xs: 4, xl: 1 } }}>
        <PageContainer
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 1.5, md: 4 },
            justifyContent: 'space-between',
          }}
        >
          <Box component="address" sx={{ fontStyle: 'normal' }}>
            <Typography variant="body2">{contactInfo.address}</Typography>
          </Box>
          <Typography variant="body2">
            <Link href={`tel:${contactInfo.phone.replace(/\s/g, '')}`} color="inherit">
              {contactInfo.phone}
            </Link>
          </Typography>
          <Typography variant="body2">
            <Link href={`mailto:${contactInfo.email}`} color="inherit">
              {contactInfo.email}
            </Link>
          </Typography>
        </PageContainer>
      </Box>
    </Box>
  );
};

export default BiophotonHomePage;
