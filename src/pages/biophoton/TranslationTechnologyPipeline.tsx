import { Alert, Box, Step, StepLabel, StepContent, Stepper, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import homeContent from '../../data/biophoton/homeContent';

const descriptions: Record<string, string> = {
  'Discovery': 'Understanding biological photon emission.',
  'Technology Development': 'Detector optimisation, spectral filtering, imaging, and signal acquisition.',
  'Biological Validation': 'Correlation with physiological, biochemical and molecular measurements.',
  'Algorithm Development': 'Signal processing, pattern recognition, and AI-assisted classification.',
  'Prototype': 'An integrated laboratory prototype.',
  'Independent Validation': 'Replication across systems and environments.',
  'Pilot Application': 'Controlled, application-specific testing.',
  'Translation': 'Partnerships with industry, agricultural or technology organisations.',
};

const TranslationTechnologyPipeline = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const steps = homeContent.technologyPipelineSteps;
  return (
    <PageShell
      title="Technology Pipeline"
      subtitle="From discovery to translation"
      breadcrumbs={[{ label: 'Translation', to: '/biophoton/translation/technology-pipeline' }, { label: 'Technology Pipeline' }]}
    >
      <ContentCard>
        <Stepper orientation={isXs ? 'vertical' : 'horizontal'} alternativeLabel={!isXs} sx={{ mb: 4 }}>
          {steps.map((s) => (
            <Step key={s} active>
              <StepLabel>{s}</StepLabel>
              {isXs && (
                <StepContent>
                  <Typography variant="body2" color="text.secondary">{descriptions[s]}</Typography>
                </StepContent>
              )}
            </Step>
          ))}
        </Stepper>
        {!isXs && (
          <Box component="ol" sx={{ pl: 3, mb: 4 }}>
            {steps.map((s) => (
              <Typography component="li" variant="body1" key={s} sx={{ mb: 1 }}>
                <strong>{s}:</strong> {descriptions[s]}
              </Typography>
            ))}
          </Box>
        )}
        <Alert severity="warning">
          These are research and technology-development opportunities. Translation into agricultural, biomedical or commercial products requires further validation, regulatory assessment and independent testing.
        </Alert>
      </ContentCard>
    </PageShell>
  );
};

export default TranslationTechnologyPipeline;
