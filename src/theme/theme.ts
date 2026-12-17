import { createTheme, type Theme } from "@mui/material/styles";
import { SPACING } from "../layout/tokens";
import { CARD_RADIUS_FACTOR, customShadows, templateColors } from "./templateTokens";

/** Live_Site design tokens (sourced from ssasr.org all.css). */
export const tokens = {
  accentOrange: "#ff7800",
  accentTeal: "#02706c",
  background: "#ffffff",
  lightSection: "#f5f5f5",
  bodyText: "#7c7c7c",
  strongText: "#2b2b2b",
  navDefault: "#9d9c9c",
  navHover: "#474747",
} as const;

/** Header collapse breakpoint in px. Not part of theme.breakpoints; MUI defaults stay unchanged. */
export const HEADER_BREAKPOINT_PX = 1024;
/** Media query matching viewports at or below the header collapse breakpoint. */
export const HEADER_COLLAPSE_QUERY = `(max-width:${HEADER_BREAKPOINT_PX}px)`;

const bodyFont = "'Nunito', 'Roboto', 'Open Sans', sans-serif";
const headingStyle = { fontWeight: 700 } as const;

/** Heading scale in rem: [sm and up (Template), xs (previous SSASR sizes)]. */
const headingSizes = {
  h1: ["2.25rem", "2rem"],
  h2: ["1.875rem", "1.65rem"],
  h3: ["1.75rem", "1.4rem"],
  h4: ["1.5rem", "1.2rem"],
  h5: ["1.375rem", "1.075rem"],
  h6: ["1.125rem", "1rem"],
} as const;

declare module "@mui/material/Paper" {
  interface PaperPropsVariantOverrides {
    interactive: true;
  }
}

/**
 * Card surface shared by MuiCard and Paper variant="outlined":
 * resting border and shadow, hover and focus-within shadow, motion guards.
 */
const cardSurface = (t: Theme) => ({
  backgroundColor: t.palette.background.paper,
  borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
  border: `1px solid ${t.palette.divider}`,
  boxShadow: t.customShadows[1],
  "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
    transition: t.transitions.create(["box-shadow", "transform"], {
      duration: 200,
      easing: "ease",
    }),
  },
  "@media (hover: hover)": { "&:hover": { boxShadow: t.customShadows[2] } },
  "&:focus-within": { boxShadow: t.customShadows[2] },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    transform: "none",
    "&:hover": { transform: "none" },
  },
});

const base = createTheme();
const heading = (key: keyof typeof headingSizes) => ({
  ...headingStyle,
  fontSize: headingSizes[key][0],
  lineHeight: 1.25,
  [base.breakpoints.down("sm")]: { fontSize: headingSizes[key][1] },
});

/**
 * Single MUI theme for the whole application.
 * Breakpoints use the MUI defaults (xs:0, sm:600, md:900, lg:1200, xl:1536).
 */
export const theme = createTheme({
  palette: {
    primary: { main: tokens.accentOrange, dark: "#a64d00", contrastText: "#ffffff" },
    secondary: { main: tokens.accentTeal, contrastText: "#ffffff" },
    error: { ...templateColors.error, contrastText: "#ffffff" },
    success: { main: templateColors.success },
    warning: { main: templateColors.warning },
    neutral: { ...templateColors.neutral },
    transparent: {
      primary: { main: "#ff78001a" },
      secondary: { main: "#02706c1a" },
    },
    text: {
      primary: templateColors.textPrimary,
      secondary: templateColors.textSecondary,
      disabled: templateColors.textDisabled,
    },
    background: { default: templateColors.page, paper: templateColors.paper },
    // Footer colors (assumption A12).
    grey: { 900: "#292929", 600: "#777777" },
  },
  customShadows,
  typography: {
    fontFamily: bodyFont,
    fontSize: 14,
    h1: heading("h1"),
    h2: heading("h2"),
    h3: heading("h3"),
    h4: heading("h4"),
    h5: heading("h5"),
    h6: heading("h6"),
    subtitle1: { fontSize: "1rem", fontWeight: 400 },
    subtitle2: { fontSize: "0.875rem", fontWeight: 500 },
    body1: { fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.6 },
    body2: { fontSize: "0.9375rem", fontWeight: 400, lineHeight: 1.6 },
    caption: { fontSize: "0.8125rem", fontWeight: 600 },
    button: { fontSize: "1rem", fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: {
      // The body shows around the Stage on wide screens (Backdrop); the Stage uses background.default.
      styleOverrides: (themeParam) => ({
        html: { scrollBehavior: "smooth" },
        "@media (prefers-reduced-motion: reduce)": {
          html: { scrollBehavior: "auto" },
        },
        body: {
          fontSize: "1.0625rem",
          lineHeight: 1.6,
          fontVariantLigatures: "none",
          backgroundColor: themeParam.palette.grey[300],
        },
      }),
    },
    // Tap targets of at least 44 x 44px below the md breakpoint (Requirement 5.4).
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          [t.breakpoints.down("md")]: { minHeight: 44, minWidth: 44 },
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          [t.breakpoints.down("md")]: { minHeight: 44, minWidth: 44 },
        }),
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: tokens.accentOrange,
          "&:hover": { color: tokens.accentTeal },
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => cardSurface(t),
      },
      variants: [
        {
          props: { variant: "interactive" },
          style: {
            cursor: "pointer",
            "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
              "&:hover": { transform: "translateY(-2px)" },
            },
          },
        },
      ],
    },
    MuiPaper: {
      styleOverrides: {
        rounded: ({ theme: t }) => ({
          borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
        }),
        root: ({ theme: t }) => ({
          "&.MuiMenu-paper": { boxShadow: t.customShadows[0] },
        }),
      },
      variants: [
        {
          props: { variant: "outlined" },
          style: ({ theme: t }) => cardSurface(t),
        },
      ],
    },
    MuiCardContent: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          padding: t.spacing(SPACING.card.padding),
          "&:last-child": { paddingBottom: t.spacing(SPACING.card.padding) },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: ({ theme: t }) => ({
          backgroundColor: t.palette.background.default,
          color: t.palette.text.secondary,
          fontWeight: 700,
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
          textTransform: "none",
          fontWeight: 500,
        }),
        containedPrimary: ({ theme: t }) => ({
          color: t.palette.primary.contrastText,
          backgroundColor: t.palette.primary.main,
          "&:hover": { backgroundColor: t.palette.primary.main },
        }),
        containedSecondary: ({ theme: t }) => ({
          color: t.palette.secondary.contrastText,
          backgroundColor: t.palette.secondary.main,
          "&:hover": { backgroundColor: t.palette.secondary.main },
        }),
        sizeLarge: ({ theme: t }) => ({
          padding: t.spacing(1, 3),
          fontSize: t.typography.body1.fontSize,
        }),
        sizeMedium: ({ theme: t }) => ({
          padding: t.spacing(0.875, 2.75),
          fontSize: t.typography.body2.fontSize,
        }),
        sizeSmall: ({ theme: t }) => ({
          padding: t.spacing(0.875, 2.35),
          fontSize: t.typography.caption.fontSize,
        }),
        startIcon: { marginRight: 12 },
        endIcon: { marginLeft: 6 },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: {
            backgroundColor: tokens.accentOrange,
            color: "#ffffff",
          },
        },
      ],
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 700, minWidth: 50 },
        sizeSmall: ({ theme: t }) => ({
          height: 28,
          fontSize: t.typography.caption.fontSize,
        }),
        sizeMedium: ({ theme: t }) => ({
          height: 32,
          fontSize: t.typography.body2.fontSize,
        }),
        filledPrimary: ({ theme: t }) => ({
          color: t.palette.primary.dark,
          backgroundColor: t.palette.transparent.primary.main,
        }),
        filledSecondary: ({ theme: t }) => ({
          color: t.palette.secondary.main,
          backgroundColor: t.palette.transparent.secondary.main,
        }),
      },
    },
  },
});
export default theme;
