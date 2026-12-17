import { Box, Grid, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material';
import PageShell from '../../components/biophoton/PageShell';
import ContentCard from '../../components/ContentCard';
import { SPACING } from '../../layout';
import facilities from '../../data/biophoton/facilities';

const facility = facilities.find((f) => f.id === 'bpe-lab');
const images = (facility?.images || []).filter((img) => img.copyrightCleared === true);

const FacilityUPE = () => {
  if (!facility) {
    return <PageShell title="UPE Facility"><ContentCard><Typography>Facility information is not available.</Typography></ContentCard></PageShell>;
  }
  return (
    <PageShell title={facility.name} subtitle="Ultra-weak photon emission measurement laboratory">
      <Grid container spacing={3} alignItems="flex-start">
<Grid item xs={12} md={6}>
<Stack spacing={SPACING.card.gap} useFlexGap>
        <ContentCard sx={{ '&:not(:last-child)': { mb: 0 } }}>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 2 }}>Operational since {facility.operationalSince}</Typography>
          <Typography>{facility.description}</Typography>
        </ContentCard>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>Cost context</Typography>
          <Typography>
            An external quote for a comparable facility was 100,000 Euros. SSASR built this facility for INR 30,000 using in-house design.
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

export default FacilityUPE;