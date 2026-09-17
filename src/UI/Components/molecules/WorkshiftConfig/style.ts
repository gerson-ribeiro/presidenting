import styled from 'styled-components';

export const WorkshiftContainer = styled.div`
  background-color: #1e293b;
  border: 2px solid #334155;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  /* Retro borders */
  box-shadow:
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
`;

export const SelectGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

export const ShiftSelect = styled.select`
  background-color: #0f172a;
  border: 1px solid #475569;
  color: #38bdf8;
  font-family: 'VT323', monospace;
  font-size: 16px;
  padding: 4px 8px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #38bdf8;
  }
`;
