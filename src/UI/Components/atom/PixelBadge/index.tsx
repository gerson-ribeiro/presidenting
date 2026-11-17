import React from 'react';
import { StyledBadge } from './style';

export interface PixelBadgeProps {
  children: React.ReactNode;
  bg?: string;
  color?: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  className?: string;
}

const variantBgMap: Record<string, string> = {
  success: '#059669',
  warning: '#d97706',
  danger: '#dc2626',
  info: '#0284c7',
  neutral: '#475569',
};

export const PixelBadge: React.FC<PixelBadgeProps> = ({ children, bg, color, variant, className }) => {
  const effectiveBg = bg || (variant ? variantBgMap[variant] : undefined);
  return (
    <StyledBadge $bg={effectiveBg} $color={color} className={className}>
      {children}
    </StyledBadge>
  );
};
