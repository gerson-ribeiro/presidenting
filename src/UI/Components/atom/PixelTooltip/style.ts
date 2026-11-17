import styled from 'styled-components';

export const TooltipContainer = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
  cursor: pointer;
  user-select: none;
`;

export const QuestionButton = styled.button<{ $size?: 'sm' | 'md' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $size }) => ($size === 'sm' ? '16px' : '20px')};
  height: ${({ $size }) => ($size === 'sm' ? '16px' : '20px')};
  font-family: 'Press Start 2P', monospace;
  font-size: ${({ $size }) => ($size === 'sm' ? '8px' : '10px')};
  font-weight: bold;
  background-color: #0f172a;
  color: #38bdf8;
  border: 1px solid #38bdf8;
  border-radius: 2px;
  cursor: pointer;
  transition: all 0.15s ease;
  line-height: 1;
  padding: 0;

  box-shadow:
    -1px 0 0 0 #000,
    1px 0 0 0 #000,
    0 -1px 0 0 #000,
    0 1px 0 0 #000;

  &:hover {
    background-color: #38bdf8;
    color: #0f172a;
    transform: translateY(-1px);
    box-shadow:
      -1px 0 0 0 #38bdf8,
      1px 0 0 0 #38bdf8,
      0 -1px 0 0 #38bdf8,
      0 1px 0 0 #38bdf8;
  }
`;

export const TooltipPopover = styled.div<{ $placement?: 'top' | 'bottom' | 'left' | 'right' }>`
  position: absolute;
  z-index: 9999;
  width: max-content;
  max-width: 280px;
  background-color: #090d16;
  border: 2px solid #38bdf8;
  padding: 10px 12px;
  color: #f1f5f9;
  font-family: 'Silkscreen', 'Press Start 2P', monospace;
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.85),
    -2px 0 0 0 #000,
    2px 0 0 0 #000,
    0 -2px 0 0 #000,
    0 2px 0 0 #000;
  text-align: left;
  pointer-events: auto;

  ${({ $placement }) => {
    switch ($placement) {
      case 'bottom':
        return `
          top: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%);
        `;
      case 'left':
        return `
          top: 50%;
          right: calc(100% + 8px);
          transform: translateY(-50%);
        `;
      case 'right':
        return `
          top: 50%;
          left: calc(100% + 8px);
          transform: translateY(-50%);
        `;
      case 'top':
      default:
        return `
          bottom: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%);
        `;
    }
  }}
`;

export const TooltipHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  border-bottom: 1px solid #1e293b;
  padding-bottom: 4px;
`;

export const TooltipTitle = styled.h6`
  font-family: 'Press Start 2P', monospace;
  font-size: 8px;
  color: #38bdf8;
  margin: 0;
  line-height: 1.3;
  text-transform: uppercase;
`;

export const TooltipBody = styled.div`
  font-family: 'VT323', monospace;
  font-size: 14px;
  color: #cbd5e1;
  line-height: 1.35;
`;
