/** Layout numbers for the 1920 x 1080 Stage. Defined once; read from here everywhere. */
export const LAYOUT = {
  stageWidth: 1920,
  stageHeight: 1080,
  headerBudget: 140,
  titleBudget: 100,
  footerBudget: 120,
  extendedMaxHeight: 2160,
} as const;

/** Card spacing in theme.spacing units (Template grid spacing 3.75 = 30px, stat-card padding 3 = 24px). */
export const SPACING = {
  card: { gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 },
} as const;
