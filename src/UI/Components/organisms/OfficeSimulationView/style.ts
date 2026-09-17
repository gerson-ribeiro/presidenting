import styled, { keyframes } from 'styled-components';

const pulseGlow = keyframes`
  0%, 100% { transform: translateY(0); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4)); }
  50% { transform: translateY(-4px); filter: drop-shadow(0 6px 8px rgba(56, 189, 248, 0.5)); }
`;

const smokeAnim = keyframes`
  0% { opacity: 0.8; transform: translateY(0) scale(0.8); }
  50% { opacity: 0.4; transform: translateY(-8px) scale(1.2); }
  100% { opacity: 0; transform: translateY(-16px) scale(1.5); }
`;

const typeAnim = keyframes`
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
`;

export const FloorplanContainer = styled.div.attrs({
  className: 'flex flex-col gap-4 bg-slate-950 border-4 border-slate-700 p-4 relative select-none',
})`
  background-image: 
    linear-gradient(to right, rgba(51, 65, 85, 0.15) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(51, 65, 85, 0.15) 1px, transparent 1px);
  background-size: 24px 24px;
`;

export const OfficeHeaderBar = styled.div.attrs({
  className: 'flex flex-wrap items-center justify-between gap-3 bg-slate-900 border-2 border-slate-700 p-3',
})``;

export const RoomsGrid = styled.div.attrs({
  className: 'grid grid-cols-1 lg:grid-cols-4 gap-4',
})``;

export const RoomCard = styled.div<{ $borderColor?: string; $cols?: number }>`
  background-color: #0b1120;
  border: 3px solid ${(props) => props.$borderColor || '#334155'};
  position: relative;
  display: flex;
  flex-direction: column;
  box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.8);
  grid-column: span ${(props) => props.$cols || 1};
`;

export const RoomHeader = styled.div<{ $bgColor?: string }>`
  background-color: ${(props) => props.$bgColor || '#1e293b'};
  border-bottom: 2px solid #334155;
  padding: 0.5rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const DeskGrid = styled.div.attrs({
  className: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 p-3',
})``;

export const DeskCard = styled.div<{ $isOccupied: boolean; $isBroken: boolean }>`
  background-color: ${(props) =>
    props.$isBroken ? '#2a1215' : props.$isOccupied ? '#131d31' : '#0f172a'};
  border: 2px solid ${(props) =>
    props.$isBroken ? '#ef4444' : props.$isOccupied ? '#38bdf8' : '#475569'};
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    border-color: ${(props) => (props.$isBroken ? '#f87171' : '#7dd3fc')};
    transform: translateY(-2px);
  }
`;

export const EmoteBubble = styled.div`
  position: absolute;
  top: -12px;
  right: -8px;
  background-color: #ffffff;
  color: #000000;
  border: 2px solid #000000;
  border-radius: 9999px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  animation: ${pulseGlow} 2s infinite ease-in-out;
  z-index: 10;
  box-shadow: 2px 2px 0px rgba(0, 0, 0, 0.5);
`;

export const SmokeEffect = styled.div`
  position: absolute;
  top: 8px;
  right: 12px;
  font-size: 20px;
  animation: ${smokeAnim} 1.5s infinite ease-out;
`;

export const TypingIndicator = styled.span`
  display: inline-block;
  animation: ${typeAnim} 1s infinite;
`;
