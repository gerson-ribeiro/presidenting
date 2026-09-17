import styled from 'styled-components';

export const LedgerContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
`;

export const SummaryBox = styled.div`
  background-color: #0f172a;
  border: 2px solid #334155;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const TransactionTable = styled.div`
  background-color: #0f172a;
  border: 2px solid #334155;
  padding: 12px;
  max-height: 400px;
  overflow-y: auto;
`;
