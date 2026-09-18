import styled from 'styled-components';

export const ModalContent = styled.div.attrs({
  className: 'flex flex-col gap-4 p-4 max-h-[80vh] overflow-y-auto font-screen text-slate-200',
})``;

export const TabNavigation = styled.div.attrs({
  className: 'flex flex-wrap gap-2 border-b-2 border-slate-700 pb-3',
})``;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  padding: 8px 12px;
  border: 2px solid ${(props) => (props.$isActive ? '#facc15' : '#475569')};
  background-color: ${(props) => (props.$isActive ? '#854d0e' : '#1e293b')};
  color: ${(props) => (props.$isActive ? '#ffffff' : '#94a3b8')};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #facc15;
    color: #ffffff;
  }
`;

export const CurrentBuildingCard = styled.div.attrs({
  className: 'bg-slate-900 border-2 border-amber-600/70 p-4 flex flex-col gap-3',
})``;

export const UpgradeCard = styled.div<{ $isInstalled?: boolean }>`
  background-color: ${(props) => (props.$isInstalled ? '#064e3b' : '#0f172a')};
  border: 2px solid ${(props) => (props.$isInstalled ? '#10b981' : '#334155')};
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.75rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${(props) => (props.$isInstalled ? '#34d399' : '#38bdf8')};
  }
`;

export const RelocationCard = styled.div<{ $isCurrent?: boolean; $isBlocked?: boolean }>`
  background-color: ${(props) =>
    props.$isCurrent ? '#1e293b' : props.$isBlocked ? '#2a1215' : '#0f172a'};
  border: 2px solid
    ${(props) =>
      props.$isCurrent ? '#64748b' : props.$isBlocked ? '#ef4444' : '#334155'};
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${(props) =>
      props.$isCurrent ? '#94a3b8' : props.$isBlocked ? '#f87171' : '#eab308'};
  }
`;

export const ProgressBarContainer = styled.div.attrs({
  className: 'w-full bg-slate-950 border-2 border-slate-700 h-5 relative overflow-hidden',
})``;

export const ProgressBarFill = styled.div<{ $percent: number; $color?: string }>`
  height: 100%;
  width: ${(props) => Math.min(100, Math.max(0, props.$percent))}%;
  background-color: ${(props) => props.$color || '#38bdf8'};
  transition: width 0.3s ease;
`;
