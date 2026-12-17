import { Step, StepLabel, Stepper, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import homeContent from '../../data/biophoton/homeContent';

const ResearchTranslationalResearch = () => {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <PageShell title="Translational Research" subtitle="From discovery towards translation">
      <ContentCard>
      <Stepper
        orientation={isXs ? 'vertical' : 'horizontal'}
        alternativeLabel={!isXs}
        activeStep={-1}
        sx={{ mb: 4 }}
      >
        {homeContent.technologyPipelineSteps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      <Typography variant="body1">
        SSASR's current work is at fundamental discovery, technology development and early biological validation. The later stages of the pipeline are future directions.
      </Typography>
      </ContentCard>
    </PageShell>
  );
};

export default ResearchTranslationalResearch;
