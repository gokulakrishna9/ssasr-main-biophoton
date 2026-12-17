import { Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PageShell from '../../components/biophoton/PageShell';
import { SPACING } from '../../layout';
import ResearchCard from '../../components/biophoton/ResearchCard';
import researchAreas from '../../data/biophoton/researchAreas';

const routes: Record<string, string> = {
  biophotonics: '/biophoton/technology/biophotonics',
  upe: '/biophoton/technology/upe',
  'plant-science': '/biophoton/research/featured-research',
  'biomedical-research': '/biophoton/research/research-projects',
  'computational-science': '/biophoton/technology/ai-computational',
  'technology-development': '/biophoton/translation/technology-pipeline',
};

const ResearchAreas = () => {
  const navigate = useNavigate();
  return (
    <PageShell title="Research Areas" subtitle="Where SSASR research is focused">
      <Grid container spacing={SPACING.card.gap}>
        {researchAreas.map((area) => {
          const showImage = area.image?.copyrightCleared;
          return (
            <Grid item key={area.id} xs={12} sm={6} lg={4}>
              <ResearchCard
                title={area.title}
                description={area.description}
                image={showImage ? area.image?.src : undefined}
                imageAlt={showImage ? area.image?.alt : undefined}
                onClick={routes[area.id] ? () => navigate(routes[area.id]) : undefined}
              />
            </Grid>
          );
        })}
      </Grid>
    </PageShell>
  );
};

export default ResearchAreas;
