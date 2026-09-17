import styled from 'styled-components';

export const DialogueWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const EmployeeInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: #1e293b;
  padding: 10px;
  border-bottom: 2px solid #334155;
`;

export const SpeechBubble = styled.div`
  background-color: #020617;
  border: 2px solid #475569;
  padding: 14px;
  position: relative;
  font-family: 'VT323', monospace;
  font-size: 19px;
  color: #e2e8f0;
  line-height: 1.4;

  box-shadow:
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
`;

export const ChoiceOption = styled.button<{ $tone: string }>`
  background-color: #0f172a;
  border: 1px solid #334155;
  padding: 12px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: all 0.1s ease;

  &:hover {
    background-color: #1e293b;
    border-color: #38bdf8;
    transform: translateX(4px);
  }
`;

export const ToneTag = styled.span<{ $tone: string }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  color: ${({ $tone }) =>
    $tone.includes('Diplomático')
      ? '#38bdf8'
      : $tone.includes('Autoritário')
      ? '#f87171'
      : $tone.includes('Pragmático')
      ? '#facc15'
      : '#4ade80'};
`;
