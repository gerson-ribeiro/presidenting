import styled from 'styled-components';

export const CatalogContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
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
