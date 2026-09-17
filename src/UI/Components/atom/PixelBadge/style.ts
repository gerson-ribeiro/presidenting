import styled from 'styled-components';

export const StyledBadge = styled.span<{ $bg?: string; $color?: string }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 8px;
  line-height: 1;
  padding: 4px 6px;
  background-color: ${({ $bg }) => $bg || '#334155'};
  color: ${({ $color }) => $color || '#ffffff'};
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-transform: uppercase;

  box-shadow: 
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
`;
