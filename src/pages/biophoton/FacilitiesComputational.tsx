import { Box, Grid, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import { SPACING } from '../../layout';
import facilities from '../../data/biophoton/facilities';

const facility = facilities.find((f) => f.id === 'computational-facility');
const images = (facility?.images || []).filter((img) => img.copyrightCleared === true);

const FacilitiesComputational = () => {
  if (!facility) {
    return <PageShell title="Computational Research"><ContentCard><Typography>Facility information is not available.</Typography></ContentCard></PageShell>;
  }
  return (
    <PageShell title={facility.name} subtitle="Signal analysis and data processing">
      <Stack spacing={SPACING.card.gap} useFlexGap>
        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography>{facility.description}</Typography>
        </ContentCard>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary">Equipment</Typography>
          <List>
            {facility.equipment.map((item) => (
              <ListItem key={item}><ListItemText primary={item} /></ListItem>
            ))}
          </List>
        </Paper>
        <ContentCard>
          {images.length > 0 ? (
            <Box>
              <Grid container spacing={2}>
                {images.map((img) => (
                  <Grid item key={img.src} xs={12} md={6}>
                    <Box component="figure" sx={{ m: 0 }}>
                      <Box component="img" src={img.src} alt={img.alt} sx={{ width: '100%', height: 'auto', display: 'block', borderRadius: 1 }} />
                      <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        {img.alt}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : (
            <Typography color="text.secondary">Photographs to be added.</Typography>
          )}
        </ContentCard>
      </Stack>
    </PageShell>
  );
};

export default FacilitiesComputational;