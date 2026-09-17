import styled from 'styled-components';

export const WizardContainer = styled.div.attrs({
  className: 'min-h-screen w-full flex flex-col bg-slate-950 text-white select-none',
})`
  background-image: 
    linear-gradient(to right, rgba(51, 65, 85, 0.1) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(51, 65, 85, 0.1) 1px, transparent 1px);
  background-size: 24px 24px;
`;

export const WizardHeader = styled.header.attrs({
  className: 'bg-slate-900 border-b-4 border-slate-700 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-lg',
})``;

export const StepProgressBar = styled.div.attrs({
  className: 'flex items-center gap-2 overflow-x-auto py-1',
})``;

export const StepBadge = styled.div<{ $isActive: boolean; $isDone: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  padding: 6px 12px;
  border-width: 2px;
  border-style: solid;
  white-space: nowrap;
  transition: all 0.2s ease;

  ${(props) => {
    if (props.$isActive) {
      return `
        background-color: #ca8a04;
        border-color: #fef08a;
        color: #000000;
        box-shadow: 2px 2px 0px #000000;
      `;
    }
    if (props.$isDone) {
      return `
        background-color: #065f46;
        border-color: #34d399;
        color: #ecfdf5;
      `;
    }
    return `
      background-color: #1e293b;
      border-color: #475569;
      color: #94a3b8;
    `;
  }}
`;

export const WizardBody = styled.main.attrs({
  className: 'flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between gap-6',
})``;

export const SelectionCard = styled.div<{ $isSelected: boolean }>`
  background-color: ${(props) => (props.$isSelected ? '#172554' : '#0f172a')};
  border: 3px solid ${(props) => (props.$isSelected ? '#38bdf8' : '#334155')};
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:hover {
    border-color: ${(props) => (props.$isSelected ? '#38bdf8' : '#64748b')};
    transform: translateY(-2px);
  }
`;

export const WizardFooter = styled.footer.attrs({
  className: 'bg-slate-900 border-t-4 border-slate-700 px-6 py-4 flex items-center justify-between gap-4 mt-auto shadow-xl',
})``;

export const ReactionBanner = styled.div.attrs({
  className: 'bg-slate-900/90 border-2 border-slate-700 p-3 flex items-center gap-3 shadow-md',
})``;

export const ColorPickerButton = styled.button<{ $color: string; $isSelected: boolean }>`
  width: 28px;
  height: 28px;
  background-color: ${(props) => props.$color};
  border: 2px solid ${(props) => (props.$isSelected ? '#fde047' : '#000000')};
  box-shadow: ${(props) => (props.$isSelected ? '0 0 8px #fde047' : '1px 1px 0 #000000')};
  cursor: pointer;
  transition: transform 0.1s ease;

  &:hover {
    transform: scale(1.15);
  }
`;

export const OptionSelectButton = styled.button<{ $isSelected: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 8px;
  padding: 6px 10px;
  background-color: ${(props) => (props.$isSelected ? '#0284c7' : '#1e293b')};
  color: ${(props) => (props.$isSelected ? '#ffffff' : '#94a3b8')};
  border: 2px solid ${(props) => (props.$isSelected ? '#38bdf8' : '#334155')};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #38bdf8;
    color: #ffffff;
  }
`;

