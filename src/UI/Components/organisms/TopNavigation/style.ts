import styled from 'styled-components';

export const NavHeader = styled.header`
  background-color: #0f172a;
  border-bottom: 3px solid #334155;
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const TopSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

export const CompanyInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const CompanyTitle = styled.h1`
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #f8fafc;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const LevelBadge = styled.span`
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  background-color: #3b82f6;
  color: #fff;
  padding: 4px 8px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const TabBar = styled.nav`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  padding: 8px 14px;
  background-color: ${({ $isActive }) => ($isActive ? '#2563eb' : '#1e293b')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  border: 1px solid ${({ $isActive }) => ($isActive ? '#38bdf8' : '#334155')};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  transition: background-color 0.1s;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#1d4ed8' : '#334155')};
    color: #ffffff;
  }
`;
