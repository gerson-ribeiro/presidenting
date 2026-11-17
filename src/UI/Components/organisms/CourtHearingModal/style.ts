import styled from 'styled-components';

export const HearingContainer = styled.div.attrs({
  className: 'flex flex-col gap-2.5 text-slate-200 select-none',
})``;

export const CourtBench = styled.div.attrs({
  className: 'p-3 bg-slate-950 border-2 border-amber-600/70 shadow-lg relative flex flex-col gap-1.5',
})`
  &::before {
    content: 'TRIBUNAL REGIONAL DO TRABALHO - VARA JUDICIAL';
    position: absolute;
    top: -10px;
    left: 14px;
    background: #020617;
    padding: 0 8px;
    font-family: 'Press Start 2P', monospace;
    font-size: 8px;
    color: #f59e0b;
    border: 1px solid #78350f;
  }
`;

export const JudgeSpeechBubble = styled.div.attrs({
  className: 'p-2 bg-amber-950/40 border border-amber-500/40 font-screen text-xs text-amber-100 leading-relaxed rounded-none relative',
})`
  border-left: 4px solid #f59e0b;
`;

export const CourtSidesGrid = styled.div.attrs({
  className: 'grid grid-cols-1 md:grid-cols-2 gap-2.5',
})``;

export const PartyPodium = styled.div.attrs({
  className: 'p-2.5 bg-slate-900 border border-slate-700 flex flex-col gap-1.5 shadow-sm',
})<{ $side: 'claimant' | 'defense' }>`
  border-top: 3px solid ${(props) => (props.$side === 'claimant' ? '#ef4444' : '#3b82f6')};
`;

export const PartySpeechBubble = styled.div.attrs({
  className: 'p-2 bg-slate-950 border border-slate-800 font-retro text-xs leading-snug text-slate-300 min-h-[38px] flex items-center',
})``;

export const PhaseTabs = styled.div.attrs({
  className: 'grid grid-cols-3 gap-1 bg-slate-950 p-1 border border-slate-800 text-[10px] font-pixel text-center',
})``;

export const PhaseTabItem = styled.div<{ $active: boolean; $completed?: boolean }>`
  padding: 6px 4px;
  background: ${(props) =>
    props.$active ? '#1e293b' : props.$completed ? '#064e3b' : '#0f172a'};
  color: ${(props) =>
    props.$active ? '#38bdf8' : props.$completed ? '#34d399' : '#64748b'};
  border: 1px solid
    ${(props) =>
      props.$active ? '#38bdf8' : props.$completed ? '#059669' : '#1e293b'};
`;

export const ArgumentCard = styled.button.attrs({
  className:
    'w-full text-left p-3 bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-amber-400 transition-all cursor-pointer flex flex-col gap-1.5 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
})<{ $isSelected?: boolean }>`
  border-color: ${(props) => (props.$isSelected ? '#f59e0b' : '#334155')};
  background-color: ${(props) => (props.$isSelected ? '#1e293b' : '#0f172a')};
`;

export const VerdictBanner = styled.div.attrs({
  className: 'p-4 border-2 shadow-xl flex flex-col gap-2 relative',
})<{ $type: 'improcedente' | 'procedente_parcial' | 'procedente_total' }>`
  background: ${(props) =>
    props.$type === 'improcedente'
      ? 'rgba(6, 78, 59, 0.4)'
      : props.$type === 'procedente_parcial'
      ? 'rgba(120, 53, 15, 0.4)'
      : 'rgba(136, 19, 55, 0.4)'};
  border-color: ${(props) =>
    props.$type === 'improcedente'
      ? '#10b981'
      : props.$type === 'procedente_parcial'
      ? '#f59e0b'
      : '#f43f5e'};
`;
