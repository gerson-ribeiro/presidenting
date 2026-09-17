import styled, { keyframes } from 'styled-components';

const pulseAlert = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
`;

export const AlertBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: #7f1d1d;
  color: #fecaca;
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  padding: 6px 10px;
  margin-bottom: 12px;
  animation: ${pulseAlert} 1.5s infinite ease-in-out;
  border: 1px solid #ef4444;
`;

export const AlertDescription = styled.p`
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #f1f5f9;
  line-height: 1.4;
  margin-bottom: 20px;
`;

export const ActionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
