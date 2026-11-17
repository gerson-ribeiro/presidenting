import styled from 'styled-components';

export const QuestContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const TabNavigation = styled.div`
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #1e293b;
  padding-bottom: 8px;
  flex-wrap: wrap;
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 2px solid ${({ $isActive }) => ($isActive ? '#eab308' : '#334155')};
  background-color: ${({ $isActive }) => ($isActive ? '#854d0e' : '#0f172a')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  transition: all 0.15s ease-in-out;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#854d0e' : '#1e293b')};
    color: #ffffff;
  }
`;

export const QuestBanner = styled.div`
  background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%);
  border: 2px solid #6366f1;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

export const QuestGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const QuestCard = styled.div<{ $isCompleted: boolean; $isClaimed: boolean }>`
  background-color: #0f172a;
  border: 2px solid
    ${({ $isClaimed, $isCompleted }) =>
      $isClaimed ? '#475569' : $isCompleted ? '#10b981' : '#38bdf8'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
  opacity: ${({ $isClaimed }) => ($isClaimed ? 0.75 : 1)};
`;

export const ProgressBarTrack = styled.div`
  width: 100%;
  height: 12px;
  background-color: #1e293b;
  border: 1px solid #334155;
  position: relative;
  overflow: hidden;
`;

export const ProgressBarFill = styled.div<{ $percent: number; $isCompleted: boolean }>`
  height: 100%;
  width: ${({ $percent }) => Math.min(100, Math.max(0, $percent))}%;
  background-color: ${({ $isCompleted }) => ($isCompleted ? '#10b981' : '#38bdf8')};
  transition: width 0.3s ease-in-out;
`;
