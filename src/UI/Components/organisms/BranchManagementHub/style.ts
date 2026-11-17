import styled from 'styled-components';

export const HubContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const SummaryBanner = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  background: #0f172a;
  border: 2px solid #334155;
  box-shadow: 4px 4px 0px #020617;
  padding: 0.9rem;
`;

export const ActiveBranchesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1rem;
`;

export const RegionsCatalogGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 1rem;
`;

export const RegionCard = styled.div<{ $locked?: boolean }>`
  background: #0f172a;
  border: 2px solid ${({ $locked }) => ($locked ? '#1e293b' : '#334155')};
  opacity: ${({ $locked }) => ($locked ? 0.75 : 1)};
  box-shadow: 4px 4px 0px #020617;
  padding: 0.95rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.75rem;
`;
