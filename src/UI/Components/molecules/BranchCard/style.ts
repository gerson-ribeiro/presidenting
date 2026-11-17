import styled from 'styled-components';

export const CardWrapper = styled.div<{ $isCrisis?: boolean }>`
  background: #0f172a;
  border: 2px solid ${({ $isCrisis }) => ($isCrisis ? '#e11d48' : '#334155')};
  box-shadow: 4px 4px 0px #020617;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  border-bottom: 1px dashed #334155;
  padding-bottom: 0.65rem;
`;

export const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
`;

export const MetricBox = styled.div`
  background: #1e293b;
  border: 1px solid #334155;
  padding: 0.45rem 0.55rem;
`;

export const ControlRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const RetroSelect = styled.select`
  width: 100%;
  background: #1e293b;
  color: #f8fafc;
  border: 2px solid #475569;
  padding: 0.45rem 0.6rem;
  font-family: 'VT323', monospace;
  font-size: 1.05rem;
  outline: none;

  &:focus {
    border-color: #38bdf8;
  }
`;

export const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed #334155;
`;
