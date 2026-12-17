import type { SxProps, Theme } from '@mui/material/styles';

/** Props mixin: lets a parent pass extra styles to a component's root element. */
export interface WithSx {
  sx?: SxProps<Theme>;
}
