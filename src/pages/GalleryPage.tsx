import { useState } from 'react';
import Box from '@mui/material/Box';
import PageContainer from "../components/PageContainer";
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import ContentCard from '../components/ContentCard';
import PageTitle from '../components/PageTitle';
import ImageGallery from '../components/ImageGallery';
import VideoPlayer from '../components/VideoPlayer';
import { galleryItems } from '../data/gallery';
import { videos } from '../data/videos';
import type { GalleryItem } from '../data/types';

export default function GalleryPage() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <PageContainer>
      <PageTitle
        title="Photo Gallery"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Photo Gallery' }]}
      />
      <ContentCard component="section" aria-labelledby="gallery-photos-heading">
        <Typography id="gallery-photos-heading" variant="h2" gutterBottom>
          Photos
        </Typography>
        <ImageGallery
          items={galleryItems}
          onItemSelect={setSelected}
          columns={{ xs: 1, sm: 2, md: 3, xl: 4 }}
        />
      </ContentCard>
      <ContentCard component="section" aria-labelledby="gallery-videos-heading">
        <Typography id="gallery-videos-heading" variant="h2" gutterBottom>
          Videos
        </Typography>
        <Grid container spacing={{ xs: 2, md: 3 }}>
          {videos.map((video) => (
            <Grid item key={video.src} xs={12} md={6} xl={4}>
              <VideoPlayer src={video.src} title={video.title} sx={{ my: 0 }} />
            </Grid>
          ))}
        </Grid>
      </ContentCard>
      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        maxWidth="lg"
        fullWidth
        aria-labelledby="lightbox-caption"
      >
        <DialogTitle id="lightbox-caption" sx={{ pr: 7 }}>
          {selected?.caption || selected?.alt}
          <IconButton
            aria-label="Close"
            onClick={() => setSelected(null)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {selected ? (
            <Box
              component="img"
              src={selected.src}
              alt={selected.alt}
              sx={{ display: 'block', width: '100%', height: 'auto' }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
