import { useCallback, useEffect, useMemo, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import type { HeroSlide } from '../data/types';
import { LAYOUT } from '../layout/tokens';
import { CARD_RADIUS_FACTOR } from '../theme/templateTokens';
import { mergeSx } from '../layout/sx';
import type { WithSx } from '../layout/types';

export interface HeroCarouselProps extends WithSx {
  slides: HeroSlide[];
}

/**
 * Pure circular index math. Returns the index reached by moving `delta`
 * positions from `current` in a list of `length` items, wrapping at both ends.
 * Returns 0 for an empty list.
 */
export function stepIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (((current + delta) % length) + length) % length;
}

export function nextIndex(current: number, length: number): number {
  return stepIndex(current, 1, length);
}

export function prevIndex(current: number, length: number): number {
  return stepIndex(current, -1, length);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function HeroCarousel({ slides, sx }: HeroCarouselProps) {
  const theme = useTheme();
  const count = slides.length;
  const multiple = count > 1;

  const plugins = useMemo(
    () =>
      multiple && !prefersReducedMotion()
        ? [Autoplay({ delay: 5000, stopOnMouseEnter: true, stopOnFocusIn: true })]
        : [],
    [multiple],
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, watchDrag: multiple },
    plugins,
  );
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return undefined;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
      emblaApi.destroy();
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const arrowSx = {
    color: 'text.secondary',
    p: 0.5,
    '&:hover': { bgcolor: 'action.hover' },
  };

  return (
    <Box
      sx={mergeSx({ position: 'relative', width: '100%', overflow: 'hidden' }, sx)}
      role="region"
      data-hero
      data-card-exempt="hero carousel"
      aria-roledescription="carousel"
    >
      {count > 0 && (
        <Box ref={emblaRef} sx={{ overflow: 'hidden' }}>
          <Box sx={{ display: 'flex' }}>
            {slides.map((slide, i) => (
              <Box
                key={`${slide.imageSrc}-${i}`}
                sx={{
                  flex: '0 0 100%',
                  minWidth: 0,
                  position: 'relative',
                }}
              >
                <Box
                  component="img"
                  src={slide.imageSrc}
                  alt={slide.alt}
                  sx={{
                    display: 'block',
                    width: '100%',
                    maxHeight: { xs: 240, sm: 400, md: 520, xl: LAYOUT.stageHeight * 0.4 },
                    objectFit: 'cover',
                  }}
                />
                {(slide.headline || slide.caption) && (
                  <Box
                    sx={{
                      position: { xs: 'static', md: 'absolute' },
                      width: { xs: '100%', md: 320 },
                      boxSizing: 'border-box',
                      bottom: { md: 25 },
                      right: { md: 12 },
                      p: '25px',
                      bgcolor: 'background.paper',
                      color: 'text.secondary',
                      borderRadius: `${theme.shape.borderRadius * CARD_RADIUS_FACTOR}px`,
                      boxShadow: { xs: 'none', md: theme.customShadows[0] },
                    }}
                  >
                    {slide.headline && (
                      <Typography
                        component="p"
                        sx={{
                          fontWeight: 'bold',
                          fontSize: 16,
                          color: 'text.secondary',
                          mb: '15px',
                        }}
                      >
                        {slide.headline}
                      </Typography>
                    )}
                    {slide.caption && (
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {slide.caption}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      )}
      {multiple && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 0.5,
            px: 1.5,
            py: 1,
          }}
        >
          <IconButton aria-label="Previous slide" onClick={scrollPrev} sx={arrowSx}>
            <ArrowBackIosNewIcon fontSize="small" />
          </IconButton>
          {slides.map((slide, i) => (
            <Box
              key={`bullet-${slide.imageSrc}-${i}`}
              component="button"
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === selected ? 'true' : undefined}
              onClick={() => emblaApi?.scrollTo(i)}
              sx={{
                width: 10,
                height: 10,
                p: 0,
                border: 1,
                borderColor: 'text.secondary',
                borderRadius: '50%',
                cursor: 'pointer',
                bgcolor: i === selected ? 'text.secondary' : 'transparent',
              }}
            />
          ))}
          <IconButton aria-label="Next slide" onClick={scrollNext} sx={arrowSx}>
            <ArrowForwardIosIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}
