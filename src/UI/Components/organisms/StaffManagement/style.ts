import styled from 'styled-components';

export const StaffContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const StaffGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`;

export const CandidateList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const CandidateCard = styled.div`
  background-color: #0f172a;
  border: 2px solid #334155;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;

  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;
