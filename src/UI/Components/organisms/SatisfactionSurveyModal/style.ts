import styled from 'styled-components';

export const ModalContent = styled.div.attrs({
  className: 'max-h-[82vh] overflow-y-auto space-y-4 font-screen text-slate-200 pr-1',
})``;

export const SummaryHeader = styled.div.attrs({
  className: 'bg-slate-900 border-2 border-purple-800/80 p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg',
})``;

export const RatingScoreBox = styled.div.attrs({
  className: 'flex items-center gap-3',
})``;

export const ResponsesList = styled.div.attrs({
  className: 'space-y-3',
})``;

export const SurveyCard = styled.div<{ $isCritical?: boolean; $isPositive?: boolean }>`
  background-color: ${(props) =>
    props.$isCritical
      ? 'rgba(69, 10, 10, 0.4)'
      : props.$isPositive
      ? 'rgba(6, 78, 59, 0.25)'
      : 'rgba(15, 23, 42, 0.7)'};
  border: 1px solid
    ${(props) =>
      props.$isCritical
        ? '#b91c1c'
        : props.$isPositive
        ? '#059669'
        : '#334155'};
  padding: 1rem;
  border-radius: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color 0.2s;

  &:hover {
    border-color: ${(props) => (props.$isCritical ? '#ef4444' : '#64748b')};
  }
`;

export const FeedbackQuote = styled.div.attrs({
  className: 'bg-slate-950/80 border-l-4 border-purple-500 p-2.5 font-screen text-xs italic text-slate-200 shadow-inner',
})``;

export const ImprovementTip = styled.div.attrs({
  className: 'bg-sky-950/40 border border-sky-900/60 p-2 font-screen text-[11px] text-sky-200 flex items-start gap-2',
})``;

export const ActionsRow = styled.div.attrs({
  className: 'flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80',
})``;
