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
  border: 2px solid ${(props) => (props.$isActive ? '#38bdf8' : '#475569')};
  background-color: ${(props) => (props.$isActive ? '#0369a1' : '#1e293b')};
  color: ${(props) => (props.$isActive ? '#ffffff' : '#94a3b8')};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #38bdf8;
    color: #ffffff;
  }
`;

export const EmployeeHeaderCard = styled.div.attrs({
  className:
    'bg-slate-900 border-2 border-sky-600/70 p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between',
})``;

export const DialogQuote = styled.div`
  background-color: #020617;
  border: 2px solid #38bdf8;
  padding: 12px 16px;
  position: relative;
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #e0f2fe;
  line-height: 1.3;
  border-radius: 2px;
  box-shadow:
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;

  &::before {
    content: '“';
    font-size: 26px;
    color: #38bdf8;
    margin-right: 6px;
  }
  &::after {
    content: '”';
    font-size: 26px;
    color: #38bdf8;
    margin-left: 6px;
  }
`;

export const StatMeterRow = styled.div.attrs({
  className: 'flex flex-col gap-1',
})``;

export const StatMeterBar = styled.div.attrs({
  className: 'w-full bg-slate-950 border-2 border-slate-700 h-4 relative overflow-hidden',
})``;

export const StatMeterFill = styled.div<{ $percent: number; $color?: string }>`
  height: 100%;
  width: ${(props) => Math.min(100, Math.max(0, props.$percent))}%;
  background-color: ${(props) => props.$color || '#38bdf8'};
  transition: width 0.3s ease;
`;

export const ActionGrid = styled.div.attrs({
  className: 'grid grid-cols-1 md:grid-cols-2 gap-3',
})``;

export const ActionCard = styled.div<{
  $isActive?: boolean;
  $variant?: 'primary' | 'warning' | 'danger' | 'success';
}>`
  background-color: ${(props) => (props.$isActive ? '#082f49' : '#0f172a')};
  border: 2px solid
    ${(props) =>
      props.$isActive
        ? '#38bdf8'
        : props.$variant === 'warning'
        ? '#f59e0b'
        : props.$variant === 'danger'
        ? '#ef4444'
        : props.$variant === 'success'
        ? '#10b981'
        : '#334155'};
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${(props) => (props.$isActive ? '#7dd3fc' : '#38bdf8')};
    background-color: ${(props) => (props.$isActive ? '#0c4a6e' : '#1e293b')};
    transform: translateY(-2px);
  }
`;
