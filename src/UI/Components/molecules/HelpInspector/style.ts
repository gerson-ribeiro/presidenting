import styled, { keyframes, css } from 'styled-components';

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 10px rgba(250, 204, 21, 0.6), inset 0 0 6px rgba(250, 204, 21, 0.4);
  }
  50% {
    box-shadow: 0 0 20px rgba(250, 204, 21, 0.9), inset 0 0 12px rgba(250, 204, 21, 0.7);
  }
`;

export const HelpFloatingContainer = styled.div`
  position: fixed;
  bottom: 16px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  font-family: 'Silkscreen', monospace;
`;

export const HelpToggleButton = styled.button<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 4px;
  border: 2px solid ${({ $isActive }) => ($isActive ? '#facc15' : '#475569')};
  background-color: ${({ $isActive }) => ($isActive ? '#854d0e' : '#1e293b')};
  color: ${({ $isActive }) => ($isActive ? '#fef08a' : '#cbd5e1')};
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;

  ${({ $isActive }) =>
    $isActive &&
    css`
      animation: ${pulseGlow} 1.8s infinite ease-in-out;
    `}

  &:hover {
    border-color: #facc15;
    background-color: ${({ $isActive }) => ($isActive ? '#a16207' : '#334155')};
    color: #ffffff;
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

export const HelpPopoverOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

export const HelpCard = styled.div`
  background: #0f172a;
  border: 3px solid #facc15;
  box-shadow: 0 0 25px rgba(0, 0, 0, 0.8), inset 0 0 10px rgba(250, 204, 21, 0.2);
  border-radius: 6px;
  padding: 18px;
  max-width: 440px;
  width: 100%;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: fadeIn 0.15s ease-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

export const HelpCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2px dashed #334155;
  padding-bottom: 8px;
`;

export const HelpTitle = styled.h4`
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  color: #facc15;
  margin: 0;
  line-height: 1.4;
`;

export const HelpCategoryBadge = styled.span`
  font-family: 'Silkscreen', monospace;
  font-size: 9px;
  background-color: #3b82f6;
  color: #ffffff;
  padding: 2px 6px;
  border-radius: 3px;
  text-transform: uppercase;
`;

export const HelpDescription = styled.p`
  font-family: 'VT323', monospace;
  font-size: 18px;
  line-height: 1.35;
  color: #e2e8f0;
  margin: 0;
`;

export const HelpCloseButton = styled.button`
  background: #334155;
  color: #f8fafc;
  border: 1px solid #64748b;
  padding: 6px 12px;
  font-family: 'Silkscreen', monospace;
  font-size: 10px;
  cursor: pointer;
  align-self: flex-end;
  border-radius: 3px;

  &:hover {
    background: #ef4444;
    border-color: #f87171;
    color: white;
  }
`;
