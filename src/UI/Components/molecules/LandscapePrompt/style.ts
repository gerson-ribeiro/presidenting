import styled, { keyframes } from 'styled-components';

const rotateAnimation = keyframes`
  0% { transform: rotate(0deg); }
  25% { transform: rotate(-90deg); }
  50% { transform: rotate(-90deg); }
  75% { transform: rotate(0deg); }
  100% { transform: rotate(0deg); }
`;

export const OverlayContainer = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99999;
  background-color: #030712;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
`;

export const RetroPhoneIcon = styled.div`
  width: 80px;
  height: 120px;
  border: 4px solid #f59e0b;
  border-radius: 12px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  animation: ${rotateAnimation} 3s ease-in-out infinite;
  box-shadow: 0 0 25px rgba(245, 158, 11, 0.4);

  &::before {
    content: '';
    position: absolute;
    top: 8px;
    width: 24px;
    height: 4px;
    background: #f59e0b;
    border-radius: 2px;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 8px;
    width: 14px;
    height: 14px;
    border: 2px solid #f59e0b;
    border-radius: 50%;
  }
`;

export const LandscapeTitle = styled.h2`
  font-family: 'Press Start 2P', monospace, sans-serif;
  font-size: 13px;
  line-height: 1.8;
  color: #fbbf24;
  margin-bottom: 16px;
  text-shadow: 2px 2px #000;
  max-width: 480px;
`;

export const LandscapeMessage = styled.p`
  font-family: 'VT323', monospace, sans-serif;
  font-size: 19px;
  color: #cbd5e1;
  max-width: 420px;
  line-height: 1.4;
  margin-bottom: 24px;
`;
