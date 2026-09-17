import styled from 'styled-components';

export const TimeContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: #020617;
  padding: 6px 12px;
  box-shadow: 
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
`;

export const TimeText = styled.span`
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #38bdf8;
  min-width: 170px;
  letter-spacing: 1px;
`;

export const SpeedButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const SpeedButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  padding: 4px 6px;
  background-color: ${({ $isActive }) => ($isActive ? '#38bdf8' : '#334155')};
  color: ${({ $isActive }) => ($isActive ? '#020617' : '#94a3b8')};
  border: 1px solid #0f172a;
  cursor: pointer;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#38bdf8' : '#475569')};
  }
`;
