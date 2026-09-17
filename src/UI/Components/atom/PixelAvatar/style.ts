import styled from 'styled-components';

export const AvatarWrapper = styled.div<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  min-width: ${({ $size }) => $size}px;
  min-height: ${({ $size }) => $size}px;
  background-color: #020617;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;

  /* Retro pixel borders */
  box-shadow: 
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;

  svg {
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
`;
