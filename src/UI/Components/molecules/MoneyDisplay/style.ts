import styled from 'styled-components';

export const MoneyContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: #020617;
  padding: 6px 12px;
  box-shadow: 
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
`;

export const CashValue = styled.span<{ $isNegative: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 13px;
  color: ${({ $isNegative }) => ($isNegative ? '#f87171' : '#4ade80')};
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const DebtIndicator = styled.span`
  font-family: 'Silkscreen', monospace;
  font-size: 11px;
  color: #fb923c;
  background-color: #451a03;
  padding: 2px 6px;
  border: 1px solid #7c2d12;
`;
