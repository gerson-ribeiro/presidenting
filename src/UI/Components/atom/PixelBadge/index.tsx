import React from 'react';
import { StyledBadge } from './style';

export interface PixelBadgeProps {
  children: React.ReactNode;
  bg?: string;
  color?: string;
}

export const PixelBadge: React.FC<PixelBadgeProps> = ({ children, bg, color }) => {
  return (
    <StyledBadge $bg={bg} $color={color}>
      {children}
    </StyledBadge>
  );
};
