import styled from 'styled-components';

export const ScreenContainer = styled.div`
  min-height: 100vh;
  background-color: #090d16;
  display: flex;
  flex-direction: column;
`;

export const MainContent = styled.main`
  flex: 1;
  max-width: 1280px;
  width: 100%;
  margin: 0 auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const NotificationPanel = styled.div`
  background-color: #020617;
  border: 2px solid #334155;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 160px;
  overflow-y: auto;

  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const NotificationItem = styled.div<{ $type: string }>`
  font-family: 'VT323', monospace;
  font-size: 15px;
  line-height: 1.2;
  color: ${({ $type }) =>
    $type === 'danger'
      ? '#f87171'
      : $type === 'warning'
      ? '#fbbf24'
      : $type === 'success'
      ? '#4ade80'
      : '#38bdf8'};
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const DayControlBar = styled.div`
  background-color: #0b1120;
  border-bottom: 3px solid #1e293b;
  padding: 8px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;
