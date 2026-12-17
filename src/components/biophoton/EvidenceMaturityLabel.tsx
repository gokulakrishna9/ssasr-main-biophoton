import Chip from '@mui/material/Chip';
import { mergeSx } from '../../layout/sx';
import type { WithSx } from '../../layout/types';

export type EvidenceLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const defaultLabels: Record<EvidenceLevel, string> = {
  1: 'Concept',
  2: 'Early Research',
  3: 'Laboratory Methodology',
  4: 'Pre-clinical Research',
  5: 'Prototype',
  6: 'Validation',
  7: 'Pilot Application',
  8: 'Translation / Deployed',
};

const colorMap: Record<EvidenceLevel, string> = {
  1: '#9e9e9e',
  2: '#9e9e9e',
  3: '#1565c0',
  4: '#1565c0',
  5: '#e65100',
  6: '#e65100',
  7: '#2e7d32',
  8: '#2e7d32',
};

export interface EvidenceMaturityLabelProps extends WithSx {
  level: EvidenceLevel;
  label?: string;
}

export default function EvidenceMaturityLabel({ level, label, sx }: EvidenceMaturityLabelProps) {
  return (
    <Chip
      size="small"
      label={`Maturity: ${level}/8 — ${label || defaultLabels[level]}`}
      sx={mergeSx(
        {
          bgcolor: colorMap[level],
          color: 'white',
          fontWeight: 500,
          fontSize: '0.8125rem',
        },
        sx,
      )}
    />
  );
}
