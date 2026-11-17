import styled from 'styled-components';

export const RecapContainer = styled.div.attrs({
  className: 'flex flex-col gap-4 text-slate-100',
})``;

export const StatGrid = styled.div.attrs({
  className: 'grid grid-cols-2 sm:grid-cols-3 gap-3',
})``;

export const StatCard = styled.div<{ $highlight?: 'green' | 'red' | 'blue' | 'amber' }>`
  background-color: #0f172a;
  border-width: 2px;
  border-style: solid;
  border-color: ${(props) => {
    switch (props.$highlight) {
      case 'green':
        return '#16a34a';
      case 'red':
        return '#dc2626';
      case 'blue':
        return '#2563eb';
      case 'amber':
        return '#d97706';
      default:
        return '#334155';
    }
  }};
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const RecapEventBox = styled.div.attrs({
  className: 'p-3 bg-slate-900 border-2 border-dashed border-amber-500/60 rounded-none flex items-start gap-3',
})``;

export const ContaminationAlertBox = styled.div.attrs({
  className: 'p-3 bg-rose-950/80 border-2 border-rose-500 flex items-start gap-3 text-rose-200',
})``;

export const EmployeeRecordCard = styled.div<{ $isIdle?: boolean }>`
  background-color: ${(props) => (props.$isIdle ? '#1e1b18' : '#0f172a')};
  border-width: 2px;
  border-style: solid;
  border-color: ${(props) => (props.$isIdle ? '#78350f' : '#334155')};
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const InquiryCard = styled.div<{ $isInvestigated?: boolean }>`
  background-color: ${(props) => (props.$isInvestigated ? '#2a1215' : '#0f172a')};
  border-width: 2px;
  border-style: solid;
  border-color: ${(props) => (props.$isInvestigated ? '#dc2626' : '#1e293b')};
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;
