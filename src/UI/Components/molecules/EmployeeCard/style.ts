import styled from 'styled-components';

export const CardWrapper = styled.div<{ $selected?: boolean }>`
  background-color: ${({ $selected }) => ($selected ? '#1e293b' : '#0f172a')};
  border: 2px solid ${({ $selected }) => ($selected ? '#38bdf8' : '#334155')};
  padding: 12px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  transition: all 0.1s ease;

  &:hover {
    border-color: #38bdf8;
    background-color: #1e293b;
  }
`;

export const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const NameText = styled.h4`
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #f8fafc;
  margin: 0;
`;

export const RoleText = styled.span`
  font-family: 'Silkscreen', monospace;
  font-size: 11px;
  color: #94a3b8;
`;

export const ThoughtBubble = styled.div`
  font-family: 'VT323', monospace;
  font-size: 15px;
  line-height: 1.2;
  color: #cbd5e1;
  background-color: #020617;
  padding: 6px 8px;
  border-left: 3px solid #6366f1;
  font-style: italic;
`;

export const StatBarContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const StatRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #94a3b8;
  font-family: 'Silkscreen', monospace;
`;

export const ProgressBar = styled.div<{ $val: number; $color: string }>`
  height: 6px;
  background-color: #334155;
  width: 100%;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: ${({ $val }) => Math.max(0, Math.min(100, $val))}%;
    background-color: ${({ $color }) => $color};
  }
`;
