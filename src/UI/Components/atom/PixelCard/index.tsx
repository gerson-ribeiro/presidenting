import React from 'react';
import { CardContainer, CardHeader, CardTitle } from './style';

export interface PixelCardProps {
  title?: React.ReactNode;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  variant?: 'dark' | 'light' | 'gold';
  className?: string;
}

export const PixelCard: React.FC<PixelCardProps> = ({
  title,
  headerAction,
  children,
  variant = 'dark',
  className,
}) => {
  return (
    <CardContainer $variant={variant} className={className}>
      {(title || headerAction) && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {headerAction && <div>{headerAction}</div>}
        </CardHeader>
      )}
      {children}
    </CardContainer>
  );
};
