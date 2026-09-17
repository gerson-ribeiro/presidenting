import React from 'react';
import { StyledButton, type ButtonVariant } from './style';

export interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'primary',
  children,
  disabled,
  ...props
}) => {
  return (
    <StyledButton $variant={variant} $disabled={disabled} disabled={disabled} {...props}>
      {children}
    </StyledButton>
  );
};
