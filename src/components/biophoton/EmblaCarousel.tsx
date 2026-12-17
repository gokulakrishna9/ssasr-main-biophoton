import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType, EmblaOptionsType, EmblaPluginType } from 'embla-carousel';
import { styled, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import IconButton from '@mui/material/IconButton';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { CARD_RADIUS_FACTOR } from '../../theme/templateTokens';
import type { WithSx } from '../../layout/types';

const CarouselRoot = styled('div', {
  shouldForwardProp: (prop) => prop !== 'fullWidth' && prop !== 'sx',
})<{ fullWidth?: boolean }>(({ theme, fullWidth }) => ({
  position: 'relative',
  width: fullWidth ? '100%' : 'min(100%, 1200px)',
  marginInline: 'auto',
  paddingBlock: theme.spacing(6),
}));

const CarouselViewport = styled('div')({
  overflow: 'hidden',
});

const CarouselContainer = styled('div')({
  display: 'flex',
  touchAction: 'pan-y pinch-zoom',
});

const CarouselSlide = styled('div', {
  shouldForwardProp: (prop) => prop !== 'basis',
})<{ basis?: string }>(({ basis = '100%' }) => ({
  position: 'relative',
  flex: `0 0 ${basis}`,
  minWidth: 0,
  paddingInline: 16,
  paddingBlock: 24,
}));

const CarouselSlideContent = styled('div', {
  shouldForwardProp: (prop) => prop !== 'tween',
})<{ tween: number }>(({ tween }) => ({
  transform: `scale(${0.35 + tween * 0.65})`,
  transformOrigin: 'center center',
  opacity: 0.08 + tween * 0.92,
  transition: 'transform 450ms cubic-bezier(0.25, 1, 0.5, 1), opacity 450ms cubic-bezier(0.25, 1, 0.5, 1)',
  willChange: 'transform, opacity',
}));

const CarouselImage = styled('img')(({ theme }) => ({
  display: 'block',
  width: '100%',
  height: 'auto',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  borderRadius: theme.shape.borderRadius * CARD_RADIUS_FACTOR,
  userSelect: 'none',
  boxShadow: theme.shadows[8],
}));

const CarouselControls = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  marginTop: theme.spacing(2),
}));

const CarouselDots = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

const CarouselDot = styled('button', {
  shouldForwardProp: (prop) => prop !== 'selected',
})<{ selected: boolean }>(({ theme, selected }) => ({
  width: 10,
  height: 10,
  padding: 0,
  border: 'none',
  borderRadius: '50%',
  cursor: 'pointer',
  backgroundColor: selected ? theme.palette.primary.main : theme.palette.action.disabled,
  transition: theme.transitions.create(['background-color', 'transform'], {
    duration: theme.transitions.duration.shorter,
  }),
  transform: selected ? 'scale(1.25)' : 'scale(1)',
  '&:hover': {
    backgroundColor: selected ? theme.palette.primary.main : theme.palette.action.hover,
  },
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

export interface EmblaCarouselProps extends WithSx {
  options?: EmblaOptionsType;
  plugins?: EmblaPluginType[];
  images?: string[];
  alt?: string;
  slideBasis?: string;
  fullWidth?: boolean;
}

export default function EmblaCarousel({
  options = {},
  plugins = [],
  images = [],
  alt = '',
  slideBasis,
  fullWidth = false,
  sx,
}: EmblaCarouselProps) {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'center',
      containScroll: 'trimSnaps',
      loop: true,
      ...options,
    },
    plugins,
  );

  const [slideTweens, setSlideTweens] = React.useState<number[]>(() =>
    images.map((_, index) => (index === 0 ? 1 : 0)),
  );
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);
  const [selectedSnap, setSelectedSnap] = React.useState(0);

  const handleScroll = React.useCallback((api: EmblaCarouselType) => {
    const viewportRect = api.rootNode().getBoundingClientRect();
    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    setSlideTweens(
      api.slideNodes().map((slide) => {
        const slideRect = slide.getBoundingClientRect();
        const slideCenter = slideRect.left + slideRect.width / 2;
        const distance = Math.abs(slideCenter - viewportCenter);
        return slideRect.width ? Math.max(0, 1 - distance / (slideRect.width * 1.5)) : 0;
      }),
    );
  }, []);

  const handleSelect = React.useCallback((api: EmblaCarouselType) => {
    setSelectedSnap(api.selectedScrollSnap());
  }, []);

  React.useEffect(() => {
    if (!emblaApi) {
      return undefined;
    }

    // Initial sync with the external Embla instance once it is available.
    setScrollSnaps(emblaApi.scrollSnapList());
    handleScroll(emblaApi);
    handleSelect(emblaApi);

    const handleReInit = (api: EmblaCarouselType) => {
      setScrollSnaps(api.scrollSnapList());
      handleScroll(api);
      handleSelect(api);
    };

    emblaApi.on('scroll', handleScroll).on('select', handleSelect).on('reInit', handleReInit);

    return () => {
      emblaApi.off('scroll', handleScroll).off('select', handleSelect).off('reInit', handleReInit);
    };
  }, [emblaApi, handleScroll, handleSelect]);

  const resolvedSlideBasis = slideBasis ?? (isSmall ? '90%' : '65%');

  return (
    <CarouselRoot fullWidth={fullWidth} sx={sx} data-card-exempt="carousel">
      <CarouselViewport ref={emblaRef}>
        <CarouselContainer>
          {images.map((src, index) => {
            const tween = slideTweens[index] ?? 0;
            return (
              <CarouselSlide
                key={src}
                basis={resolvedSlideBasis}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${images.length}`}
              >
                <CarouselSlideContent tween={tween}>
                  <CarouselImage src={src} alt={alt || `Slide ${index + 1}`} draggable={false} />
                </CarouselSlideContent>
              </CarouselSlide>
            );
          })}
        </CarouselContainer>
      </CarouselViewport>

      <CarouselControls>
        <IconButton onClick={() => emblaApi?.scrollPrev()} aria-label="Previous slide" size="large">
          <ArrowBackIosNewIcon fontSize="small" />
        </IconButton>
        <CarouselDots>
          {scrollSnaps.map((_, index) => (
            <CarouselDot
              key={index}
              selected={index === selectedSnap}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === selectedSnap}
            />
          ))}
        </CarouselDots>
        <IconButton onClick={() => emblaApi?.scrollNext()} aria-label="Next slide" size="large">
          <ArrowForwardIosIcon fontSize="small" />
        </IconButton>
      </CarouselControls>
    </CarouselRoot>
  );
}
