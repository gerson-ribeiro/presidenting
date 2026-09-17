import styled, { keyframes } from 'styled-components';

const floatLogo = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

const blinkStars = keyframes`
  0%, 100% { opacity: 0.2; }
  50% { opacity: 0.9; }
`;

export const MainMenuContainer = styled.div.attrs({
  className: 'min-h-screen w-full flex flex-col items-center justify-between p-6 bg-slate-950 text-white relative overflow-hidden select-none',
})`
  background-image: 
    radial-gradient(ellipse at top, #1e1b4b 0%, #030712 70%);
`;

export const CitySkyline = styled.div.attrs({
  className: 'absolute bottom-0 left-0 right-0 h-48 pointer-events-none opacity-25 z-0 flex items-end justify-between px-4',
})`
  background: repeating-linear-gradient(
    90deg,
    #0f172a,
    #0f172a 30px,
    #1e293b 30px,
    #1e293b 60px,
    #020617 60px,
    #020617 90px
  );
  mask-image: linear-gradient(to top, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%);
`;

export const StarField = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  pointer-events: none;
  background-image: radial-gradient(2px 2px at 20px 30px, #ffffff, rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 60px 80px, #38bdf8, rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 120px 40px, #fde047, rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 200px 100px, #ffffff, rgba(0,0,0,0)),
                    radial-gradient(3px 3px at 300px 60px, #ffffff, rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 450px 30px, #38bdf8, rgba(0,0,0,0));
  background-repeat: repeat;
  background-size: 500px 200px;
  animation: ${blinkStars} 4s infinite ease-in-out;
  opacity: 0.4;
`;

export const LogoSection = styled.div.attrs({
  className: 'flex flex-col items-center text-center mt-12 z-10',
})`
  animation: ${floatLogo} 3s ease-in-out infinite;
`;

export const LogoTitle = styled.h1.attrs({
  className: 'font-pixel text-4xl sm:text-6xl text-yellow-400 tracking-wider',
})`
  text-shadow: 
    3px 3px 0px #b45309,
    6px 6px 0px #000000,
    0 0 25px rgba(250, 204, 21, 0.4);
`;

export const MenuCard = styled.div.attrs({
  className: 'flex flex-col gap-4 w-full max-w-md bg-slate-900/90 border-4 border-slate-700 p-6 z-10 shadow-2xl backdrop-blur-sm',
})`
  box-shadow: 6px 6px 0px #000000;
`;

export const MenuOptionButton = styled.button<{ $variant?: 'gold' | 'cyan' | 'slate' | 'danger' }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  padding: 14px 16px;
  border-width: 3px;
  border-style: solid;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  text-transform: uppercase;

  ${(props) => {
    switch (props.$variant) {
      case 'gold':
        return `
          background-color: #ca8a04;
          border-color: #fef08a #854d0e #854d0e #fef08a;
          color: #000000;
          box-shadow: 3px 3px 0px #000000;
          &:hover:not(:disabled) {
            background-color: #eab308;
            transform: translate(-2px, -2px);
            box-shadow: 5px 5px 0px #000000;
          }
        `;
      case 'cyan':
        return `
          background-color: #0284c7;
          border-color: #bae6fd #075985 #075985 #bae6fd;
          color: #ffffff;
          box-shadow: 3px 3px 0px #000000;
          &:hover:not(:disabled) {
            background-color: #0ea5e9;
            transform: translate(-2px, -2px);
            box-shadow: 5px 5px 0px #000000;
          }
        `;
      case 'danger':
        return `
          background-color: #991b1b;
          border-color: #fca5a5 #450a0a #450a0a #fca5a5;
          color: #ffffff;
          box-shadow: 3px 3px 0px #000000;
          &:hover:not(:disabled) {
            background-color: #b91c1c;
          }
        `;
      default:
        return `
          background-color: #1e293b;
          border-color: #475569 #0f172a #0f172a #475569;
          color: #e2e8f0;
          box-shadow: 3px 3px 0px #000000;
          &:hover:not(:disabled) {
            background-color: #334155;
            transform: translate(-2px, -2px);
            box-shadow: 5px 5px 0px #000000;
          }
        `;
    }
  }}

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    filter: grayscale(80%);
    box-shadow: none;
    transform: none;
  }

  &:active:not(:disabled) {
    transform: translate(2px, 2px);
    box-shadow: 1px 1px 0px #000000;
  }
`;
