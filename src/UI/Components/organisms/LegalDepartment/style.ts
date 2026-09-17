import styled from 'styled-components';

export const LegalContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const LawsuitCard = styled.div<{ $status: string }>`
  background-color: #0f172a;
  border: 2px solid ${({ $status }) =>
    $status === 'pending' ? '#f59e0b' : $status === 'hearing' ? '#38bdf8' : '#64748b'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;
