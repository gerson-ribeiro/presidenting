import styled from 'styled-components';

export const NavHeader = styled.header`
  background-color: #0f172a;
  border-bottom: 3px solid #334155;
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
export const TopSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

export const CompanyInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const CompanyTitle = styled.h1`
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #f8fafc;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const LevelBadge = styled.span`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  background-color: #3b82f6;
  color: #fff;
  padding: 4px 8px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const TabBar = styled.nav`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Silkscreen', monospace;
  font-size: 10px;
  font-weight: 700;
  padding: 5px 8px;
  background-color: ${({ $isActive }) => ($isActive ? '#2563eb' : '#1e293b')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  border: 1px solid ${({ $isActive }) => ($isActive ? '#38bdf8' : '#334155')};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  letter-spacing: 0.01em;
  transition: background-color 0.1s;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#1d4ed8' : '#334155')};
    color: #ffffff;
  }
`;

export const NewspaperButton = styled.button<{ $hasUnread?: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  padding: 8px 12px;
  background-color: ${({ $hasUnread }) => ($hasUnread ? '#b45309' : '#1e293b')};
  color: ${({ $hasUnread }) => ($hasUnread ? '#fef08a' : '#cbd5e1')};
  border: 1px solid ${({ $hasUnread }) => ($hasUnread ? '#f59e0b' : '#475569')};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  margin-left: auto;
  transition: all 0.15s;

  &:hover {
    background-color: #d97706;
    color: #ffffff;
    border-color: #fbbf24;
  }
`;

export const AudioControlsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: #0f172a;
  border: 1px solid #334155;
  padding: 4px 6px;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.5);
`;

export const AudioIconButton = styled.button<{ $isActive?: boolean; $isMuted?: boolean }>`
  font-family: 'Silkscreen', monospace;
  font-size: 10px;
  padding: 4px 8px;
  background-color: ${({ $isActive, $isMuted }) =>
    $isMuted ? '#450a0a' : $isActive ? '#14532d' : '#1e293b'};
  color: ${({ $isActive, $isMuted }) =>
    $isMuted ? '#f87171' : $isActive ? '#4ade80' : '#94a3b8'};
  border: 1px solid
    ${({ $isActive, $isMuted }) =>
      $isMuted ? '#ef4444' : $isActive ? '#22c55e' : '#334155'};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.12s ease;

  &:hover {
    background-color: ${({ $isMuted }) => ($isMuted ? '#7f1d1d' : '#334155')};
    color: #ffffff;
    border-color: #60a5fa;
  }
`;

export const HeaderActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;
