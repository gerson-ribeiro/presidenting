import styled from 'styled-components';

export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
  backdrop-filter: blur(2px);
`;

export const ModalCard = styled.div<{ $maxWidth?: string; $borderColor?: string }>`
  background-color: #0f172a;
  color: #f8fafc;
  position: relative;
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || '540px'};
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow: hidden;

  /* Pixel Art Borders */
  box-shadow:
    -4px 0 0 0 #000,
    4px 0 0 0 #000,
    0 -4px 0 0 #000,
    0 4px 0 0 #000,
    inset 2px 2px 0 0 rgba(255, 255, 255, 0.2),
    inset -2px -2px 0 0 rgba(0, 0, 0, 0.6);
  border: 2px solid ${({ $borderColor }) => $borderColor || '#38bdf8'};
`;

export const ModalBody = styled.div`
  overflow-y: auto;
  flex: 1;
  padding-right: 4px;
  min-height: 0;
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2px dashed #334155;
  padding-bottom: 12px;
  margin-bottom: 16px;
  flex-shrink: 0;
`;

export const ModalTitle = styled.h2`
  font-family: 'Press Start 2P', monospace;
  font-size: 12px;
  color: #38bdf8;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: uppercase;
  line-height: 1.4;
`;

export const ModalCloseBtn = styled.button`
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #f87171;
  }
`;
