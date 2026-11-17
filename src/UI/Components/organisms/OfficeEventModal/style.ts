import styled from 'styled-components';

export const EventContainer = styled.div.attrs({
  className: 'flex flex-col gap-3.5 text-slate-200 select-none max-h-[75vh] overflow-y-auto pr-1',
})``;

export const EventHeader = styled.div.attrs({
  className: 'flex items-start gap-4 p-3 bg-slate-900/90 border-2 border-slate-700 shadow-md',
})<{ $severity: 'low' | 'medium' | 'high' }>`
  border-left-width: 6px;
  border-left-color: ${(props) =>
    props.$severity === 'high'
      ? '#ef4444'
      : props.$severity === 'medium'
      ? '#f59e0b'
      : '#38bdf8'};
`;

export const EventIconBox = styled.div.attrs({
  className: 'text-3xl p-2 bg-slate-950 border border-slate-700 shrink-0 flex items-center justify-center',
})`
  width: 48px;
  height: 48px;
`;

export const NarrativeBox = styled.div.attrs({
  className: 'p-3 bg-slate-950/80 border border-slate-800 font-screen text-xs text-slate-300 leading-relaxed relative',
})`
  &::before {
    content: 'RELATÓRIO DE OCORRÊNCIA';
    position: absolute;
    top: -9px;
    left: 12px;
    background: #0f172a;
    padding: 0 6px;
    font-family: 'Press Start 2P', monospace;
    font-size: 8px;
    color: #94a3b8;
  }
`;

export const ChoiceList = styled.div.attrs({
  className: 'flex flex-col gap-2.5 mt-1',
})``;

export const ChoiceCard = styled.button.attrs({
  className:
    'w-full text-left p-3 bg-slate-900/80 hover:bg-slate-800/90 border-2 border-slate-700 hover:border-amber-400 transition-all cursor-pointer flex flex-col gap-1.5 relative group focus:outline-none',
})<{ $isDanger?: boolean }>`
  &:hover {
    border-color: ${(props) => (props.$isDanger ? '#ef4444' : '#f59e0b')};
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.15);
  }
`;

export const ChoiceHeader = styled.div.attrs({
  className: 'flex items-center justify-between gap-2',
})``;

export const ChoiceTitle = styled.span.attrs({
  className: 'font-screen font-bold text-xs sm:text-sm text-amber-300 group-hover:text-amber-200',
})``;

export const ConsequenceBadge = styled.span.attrs({
  className: 'font-pixel text-[10px] px-2 py-0.5 border text-slate-300 shrink-0',
})<{ $type?: 'cost' | 'buff' | 'debuff' | 'neutral' }>`
  background: ${(props) =>
    props.$type === 'cost'
      ? '#7f1d1d'
      : props.$type === 'buff'
      ? '#064e3b'
      : props.$type === 'debuff'
      ? '#831843'
      : '#1e293b'};
  border-color: ${(props) =>
    props.$type === 'cost'
      ? '#ef4444'
      : props.$type === 'buff'
      ? '#10b981'
      : props.$type === 'debuff'
      ? '#ec4899'
      : '#475569'};
  color: ${(props) =>
    props.$type === 'cost'
      ? '#fecaca'
      : props.$type === 'buff'
      ? '#a7f3d0'
      : props.$type === 'debuff'
      ? '#fbcfe8'
      : '#cbd5e1'};
`;

export const EffectsContainer = styled.div.attrs({
  className: 'flex flex-wrap gap-2 pt-2 border-t border-slate-800/80 mt-1',
})``;
