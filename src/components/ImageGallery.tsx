import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type { Breakpoint } from "@mui/material/styles";
import type { GalleryItem } from "../data/types";
import { mergeSx } from "../layout/sx";
import type { WithSx } from "../layout/types";

export interface ImageGalleryProps extends WithSx {
  items: GalleryItem[];
  onItemSelect?: (item: GalleryItem) => void;
  /** Tiles per row at each breakpoint. Omit for the default (30% tiles, one column at 650px). */
  columns?: Partial<Record<Breakpoint, number>>;
}

const MOBILE = "@media (max-width:650px)";
const TILE_GAP_PX = 20; // 10px margin on each side of a tile

function tileWidths(columns: Partial<Record<Breakpoint, number>>) {
  const widths: Partial<Record<Breakpoint, string>> = {};
  for (const [bp, n] of Object.entries(columns) as [Breakpoint, number][]) {
    widths[bp] = `calc(100% / ${n} - ${TILE_GAP_PX}px)`;
  }
  return widths;
}

export default function ImageGallery({ items, onItemSelect, columns, sx }: ImageGalleryProps) {
  const tileSx = columns
    ? { margin: "0 10px 15px", width: tileWidths(columns) }
    : {
        margin: "0 10px 15px",
        width: "30%",
        [MOBILE]: { width: "100%", margin: "0 0 15px" },
      };
  return (
    <Box
      sx={mergeSx(
        {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          m: 0,
          p: 0,
          width: "100%",
        },
        sx,
      )}
    >
      {items.map((item, index) => {
        const image = (
          <Box
            component="img"
            src={item.src}
            alt={item.alt}
            loading="lazy"
            sx={{
              display: "block",
              width: "100%",
              height: "150px",
              objectFit: "cover",
              [MOBILE]: { height: "200px" },
            }}
          />
        );
        return (
          <Box
            key={`${item.src}-${index}`}
            sx={tileSx}
          >
            {onItemSelect ? (
              <ButtonBase
                onClick={() => onItemSelect(item)}
                sx={{ display: "block", width: "100%" }}
                aria-label={`View ${item.caption || item.alt}`}
              >
                {image}
              </ButtonBase>
            ) : (
              image
            )}
            {item.caption ? (
              <Box sx={{ color: "text.primary", fontSize: "13px", mt: "4px" }}>{item.caption}</Box>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}
