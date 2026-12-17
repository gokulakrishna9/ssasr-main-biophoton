import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';
import type { WithSx } from '../../layout/types';

export interface CtaButtonProps extends WithSx {
  label: string;
  to: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  color?: ButtonProps['color'];
}

export default function CtaButton({
  label,
  to,
  variant = 'contained',
  size = 'medium',
  color = 'primary',
  sx,
}: CtaButtonProps) {
  const navigate = useNavigate();
  return (
    <Button
      variant={variant}
      size={size}
      color={color}
      sx={sx}
      onClick={() => navigate(to)}
      disableElevation={variant === 'contained'}
    >
      {label}
    </Button>
  );
}
