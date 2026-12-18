import { describe, expect, it } from 'vitest';
import { getContrastRatio } from '@mui/material/styles';
import { theme } from '../theme/theme';

describe('BackButton contrast', () => {
  const { palette } = theme;

  it('text and icon (primary.dark) on the white button are at least 4.5:1', () => {
    expect(getContrastRatio(palette.primary.dark, palette.common.white)).toBeGreaterThanOrEqual(4.5);
  });

  it('the focus outline (text.secondary) on the orange title bar is at least 3:1', () => {
    expect(getContrastRatio(palette.text.secondary, palette.primary.main)).toBeGreaterThanOrEqual(3);
  });
});
