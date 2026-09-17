import styled from 'styled-components';

export const CardContainer = styled.div<{ $variant?: 'dark' | 'light' | 'gold' }>`
  background-color: ${({ $variant }) =>
    $variant === 'light' ? '#f8fafc' : $variant === 'gold' ? '#1c1917' : '#1e293b'};
  color: ${({ $variant }) => ($variant === 'light' ? '#0f172a' : '#f8fafc')};
  position: relative;
  padding: 16px;

  /* Thick pixel borders */
  box-shadow: 
    -4px 0 0 0 #0f172a,
    4px 0 0 0 #0f172a,
    0 -4px 0 0 #0f172a,
    0 4px 0 0 #0f172a,
    inset 2px 2px 0 0 rgba(255, 255, 255, 0.1),
    inset -2px -2px 0 0 rgba(0, 0, 0, 0.4);
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2px dashed #475569;
  padding-bottom: 8px;
  margin-bottom: 12px;
`;

export const CardTitle = styled.h3`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  color: #38bdf8;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: uppercase;
`;
