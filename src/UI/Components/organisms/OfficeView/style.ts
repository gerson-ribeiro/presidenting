import styled from 'styled-components';

export const OfficeContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const FloorPlan = styled.div`
  background: #1e293b;
  border: 4px solid #0f172a;
  padding: 20px;
  position: relative;
  min-height: 480px;
  box-shadow: 
    -4px 0 0 0 #000,
    4px 0 0 0 #000,
    0 -4px 0 0 #000,
    0 4px 0 0 #000;

  /* Pixel grid pattern background */
  background-image: 
    linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 24px 24px;
`;

export const RoomDivider = styled.div`
  border: 2px dashed #475569;
  padding: 16px;
  margin-bottom: 20px;
  background-color: rgba(15, 23, 42, 0.6);
`;

export const RoomHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

export const RoomTitle = styled.h3`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  color: #38bdf8;
  margin: 0;
  text-transform: uppercase;
`;

export const DeskGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
`;

export const DeskCard = styled.div<{ $isBroken: boolean; $hasEmployee: boolean }>`
  background-color: ${({ $isBroken }) => ($isBroken ? '#450a0a' : '#020617')};
  border: 2px solid ${({ $isBroken }) => ($isBroken ? '#ef4444' : '#334155')};
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  transition: transform 0.1s ease;

  box-shadow: 
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;

  &:hover {
    border-color: #38bdf8;
  }
`;

export const CommonAreasBar = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
`;

export const CommonAreaCard = styled.div`
  background-color: #090d16;
  border: 2px solid #334155;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
