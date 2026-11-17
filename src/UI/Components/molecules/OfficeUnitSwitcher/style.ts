import styled from 'styled-components';

export const SwitcherBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 0.65rem 0.9rem;
  background: #0f172a;
  border: 2px solid #334155;
  box-shadow: 4px 4px 0px #020617;
`;

export const SwitcherButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const SwitcherTab = styled.button<{ $active: boolean; $hasAlert?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.85rem;
  font-family: 'Press Start 2P', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.03em;
  border: 2px solid ${({ $active, $hasAlert }) => ($hasAlert ? '#f43f5e' : $active ? '#38bdf8' : '#334155')};
  background: ${({ $active }) => ($active ? '#0284c7' : '#1e293b')};
  color: ${({ $active }) => ($active ? '#ffffff' : '#cbd5e1')};
  box-shadow: ${({ $active }) => ($active ? '2px 2px 0px #0369a1' : '3px 3px 0px #020617')};
  cursor: pointer;
  transition: transform 0.1s ease, background 0.15s ease;

  &:hover {
    background: ${({ $active }) => ($active ? '#0284c7' : '#334155')};
    transform: translate(-1px, -1px);
  }
`;

export const SwitcherMeta = styled.div`
  font-family: 'VT323', monospace;
  font-size: 1.05rem;
  color: #94a3b8;
`;
