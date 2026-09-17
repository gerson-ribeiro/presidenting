import styled, { keyframes } from 'styled-components';

const shakeAnimation = keyframes`
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  10%, 30%, 50%, 70%, 90% { transform: translate(-8px, -2px) rotate(-1deg); }
  20%, 40%, 60%, 80% { transform: translate(8px, 2px) rotate(1deg); }
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(2, 6, 23, 0.88);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
`;

export const ShakeContainer = styled.div`
  animation: ${shakeAnimation} 0.55s ease-in-out;
  width: 100%;
  max-width: 520px;
  background-color: #0f172a;
  border: 4px solid #ef4444;
  box-shadow: 
    -4px 0 0 0 #000,
    4px 0 0 0 #000,
    0 -4px 0 0 #000,
    0 4px 0 0 #000,
    0 10px 30px rgba(239, 68, 68, 0.3);
  display: flex;
  flex-direction: column;
`;

export const ModalHeader = styled.div`
  background-color: #7f1d1d;
  border-bottom: 3px solid #ef4444;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const ModalBody = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: #f1f5f9;
`;
