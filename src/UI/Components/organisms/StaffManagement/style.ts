import styled from 'styled-components';

export const StaffContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const TabNav = styled.div`
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #334155;
  padding-bottom: 8px;
  overflow-x: auto;
  flex-wrap: wrap;
`;

export const TabBtn = styled.button<{ $active: boolean }>`
  font-family: inherit;
  font-size: 11px;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 2px solid ${({ $active }) => ($active ? '#38bdf8' : '#334155')};
  background-color: ${({ $active }) => ($active ? '#0369a1' : '#0f172a')};
  color: ${({ $active }) => ($active ? '#ffffff' : '#94a3b8')};
  transition: all 0.15s ease-in-out;

  &:hover {
    background-color: ${({ $active }) => ($active ? '#0284c7' : '#1e293b')};
    color: #ffffff;
  }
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
