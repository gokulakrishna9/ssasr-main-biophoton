import { Box, Grid, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import { SPACING } from '../../layout';
import facilities from '../../data/biophoton/facilities';

const facility = facilities.find((f) => f.id === 'imaging-facility');
const images = (facility?.images || []).filter((img) => img.copyrightCleared === true);

const FacilitiesImaging = () => {
  if (!facility) {
    return <PageShell title="Imaging Facility"><ContentCard><Typography>Facility information is not available.</Typography></ContentCard></PageShell>;
  }
  return (
    <PageShell title={facility.name} subtitle="Optical imaging for biological specimens">
      <Grid container spacing={3} alignItems="flex-start">
<Grid item xs={12} md={6}>
<Stack spacing={SPACING.card.gap} useFlexGap>
        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography>{facility.description}</Typography>
        </ContentCard>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Oxford Instruments Andor BC43 sCMOS system</Typography>
          <Typography>
            SSASR researchers access the Oxford Instruments Andor BC43 sCMOS system through the collaboration with Palacký University Olomouc. The system is not owned by SSASR.
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary">Equipment</Typography>
          <List>
            {facility.equipment.map((item) => (
              <ListItem key={item}><ListItemText primary={item} /></ListItem>
            ))}
          </List>
        </Paper>
</Stack>
</Grid>
<Grid item xs={12} md={6}>
        <ContentCard>
          {images.length > 0 ? (
            <Box>
              <Grid container spacing={2}>
                {images.map((img) => (
                  <Grid item key={img.src} xs={12} sm={6}>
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
</Grid>
      </Grid>
    </PageShell>
  );
};

export default FacilitiesImaging;