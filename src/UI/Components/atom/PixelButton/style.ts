import styled from 'styled-components';

export type ButtonVariant = 'primary' | 'success' | 'danger' | 'warning' | 'neutral';

const variantColors: Record<ButtonVariant, { bg: string; hover: string; border: string; text: string }> = {
  primary: { bg: '#2563eb', hover: '#1d4ed8', border: '#1e3a8a', text: '#ffffff' },
  success: { bg: '#059669', hover: '#047857', border: '#064e3b', text: '#ffffff' },
  danger: { bg: '#dc2626', hover: '#b91c1c', border: '#7f1d1d', text: '#ffffff' },
  warning: { bg: '#d97706', hover: '#b45309', border: '#78350f', text: '#ffffff' },
  neutral: { bg: '#334155', hover: '#475569', border: '#0f172a', text: '#f1f5f9' },
};

export const StyledButton = styled.button<{ $variant: ButtonVariant; $disabled?: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  line-height: 1.2;
  padding: 8px 14px;
  background-color: ${({ $variant }) => variantColors[$variant].bg};
  color: ${({ $variant }) => variantColors[$variant].text};
  border: none;
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: transform 0.05s ease;

  /* Pixelated retro borders */
  box-shadow: 
    -3px 0 0 0 #000,
    3px 0 0 0 #000,
    0 -3px 0 0 #000,
    0 3px 0 0 #000,
    inset -2px -2px 0 0 ${({ $variant }) => variantColors[$variant].border},
    inset 2px 2px 0 0 rgba(255, 255, 255, 0.4);

  &:hover:not(:disabled) {
    background-color: ${({ $variant }) => variantColors[$variant].hover};
  }

  &:active:not(:disabled) {
    transform: translate(2px, 2px);
    box-shadow: 
      -3px 0 0 0 #000,
      3px 0 0 0 #000,
      0 -3px 0 0 #000,
      0 3px 0 0 #000,
      inset 2px 2px 0 0 ${({ $variant }) => variantColors[$variant].border};
  }
`;
