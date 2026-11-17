import styled from 'styled-components';

export const CatalogContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const TabNavigation = styled.div`
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #1e293b;
  padding-bottom: 8px;
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 2px solid ${({ $isActive }) => ($isActive ? '#38bdf8' : '#334155')};
  background-color: ${({ $isActive }) => ($isActive ? '#0284c7' : '#0f172a')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  transition: all 0.15s ease-in-out;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#0284c7' : '#1e293b')};
    color: #ffffff;
  }
`;

export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 16px;
`;

export const ProductCard = styled.div<{ $difficulty: string }>`
  background-color: #0f172a;
  border: 2px solid ${({ $difficulty }) =>
    $difficulty === 'facil' ? '#10b981' : $difficulty === 'medio' ? '#38bdf8' : '#a855f7'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const SupplierGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const SupplierCard = styled.div<{ $isSelected: boolean }>`
  background-color: #0f172a;
  border: 2px solid ${({ $isSelected }) => ($isSelected ? '#10b981' : '#334155')};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const PatentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const PatentCard = styled.div<{ $status: string }>`
  background-color: #0f172a;
  border: 2px solid ${({ $status }) =>
    $status === 'registered_inpi'
      ? '#10b981'
      : $status === 'completed'
      ? '#eab308'
      : $status === 'researching'
      ? '#38bdf8'
      : '#334155'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;
