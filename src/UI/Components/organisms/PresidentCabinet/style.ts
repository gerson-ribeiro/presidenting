import styled from 'styled-components';

export const CabinetContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const TabNavigation = styled.div`
  display: flex;
  gap: 8px;
  border-bottom: 2px solid #1e293b;
  padding-bottom: 8px;
  flex-wrap: wrap;
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 11px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 2px solid ${({ $isActive }) => ($isActive ? '#f59e0b' : '#334155')};
  background-color: ${({ $isActive }) => ($isActive ? '#78350f' : '#0f172a')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  transition: all 0.15s ease-in-out;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#78350f' : '#1e293b')};
    color: #ffffff;
  }
`;

export const HeaderBanner = styled.div`
  background: linear-gradient(135deg, #31102b 0%, #0f172a 100%);
  border: 2px solid #f43f5e;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

export const SkillGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const SkillCard = styled.div<{ $isUnlocked: boolean }>`
  background-color: #0f172a;
  border: 2px solid ${({ $isUnlocked }) => ($isUnlocked ? '#10b981' : '#f59e0b')};
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
  position: relative;
`;

export const AssetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const AssetCard = styled.div<{ $isOwned: boolean }>`
  background-color: #0f172a;
  border: 2px solid ${({ $isOwned }) => ($isOwned ? '#10b981' : '#e2e8f0')};
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
  opacity: ${({ $isOwned }) => ($isOwned ? 0.9 : 1)};
`;

export const ProLaboreCard = styled.div`
  background-color: #0f172a;
  border: 2px solid #38bdf8;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;
