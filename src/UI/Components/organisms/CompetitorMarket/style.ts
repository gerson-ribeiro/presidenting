import styled from 'styled-components';

export const MarketContainer = styled.div`
  padding: 16px;
  background-color: #0b0f19;
  min-height: calc(100vh - 120px);
  font-family: 'Silkscreen', monospace;
  color: #f1f5f9;
`;

export const MarketHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
  border-bottom: 2px solid #1e293b;
  padding-bottom: 14px;
`;

export const MarketTitle = styled.h2`
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #38bdf8;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const SubNavigation = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  overflow-x: auto;
  padding-bottom: 4px;
`;

export const SubNavButton = styled.button<{ $isActive: boolean }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  padding: 8px 14px;
  background-color: ${({ $isActive }) => ($isActive ? '#0284c7' : '#1e293b')};
  color: ${({ $isActive }) => ($isActive ? '#ffffff' : '#94a3b8')};
  border: 1px solid ${({ $isActive }) => ($isActive ? '#38bdf8' : '#334155')};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;

  &:hover {
    background-color: ${({ $isActive }) => ($isActive ? '#0369a1' : '#334155')};
    color: #ffffff;
  }
`;

export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
`;

export const SummaryCard = styled.div`
  background-color: #111827;
  border: 1px solid #1f2937;
  padding: 12px 14px;
`;

export const SummaryCardLabel = styled.span`
  font-family: 'Silkscreen', monospace;
  font-size: 10px;
  color: #94a3b8;
  display: block;
  margin-bottom: 4px;
`;

export const SummaryCardValue = styled.div<{ $variant?: 'positive' | 'negative' | 'neutral' }>`
  font-family: 'Press Start 2P', monospace;
  font-size: 13px;
  color: ${({ $variant }) =>
    $variant === 'positive'
      ? '#34d399'
      : $variant === 'negative'
      ? '#f87171'
      : '#f8fafc'};
`;

export const CompanyGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

export const CompanyCard = styled.div`
  background-color: #0f172a;
  border: 2px solid #334155;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.15s;

  &:hover {
    border-color: #38bdf8;
  }
`;

export const CompanyCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
`;

export const CompanyName = styled.h3`
  font-family: 'Press Start 2P', monospace;
  font-size: 12px;
  color: #f8fafc;
  margin: 0 0 4px 0;
`;

export const PriceBanner = styled.div`
  background-color: #1e293b;
  border: 1px solid #334155;
  padding: 10px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const PriceValue = styled.div`
  font-family: 'Press Start 2P', monospace;
  font-size: 14px;
  color: #38bdf8;
`;

export const PriceVariation = styled.div<{ $isPositive: boolean }>`
  font-family: 'Silkscreen', monospace;
  font-size: 11px;
  color: ${({ $isPositive }) => ($isPositive ? '#34d399' : '#f87171')};
  display: flex;
  align-items: center;
  gap: 4px;
`;

export const KeyStaffContainer = styled.div`
  background-color: #111827;
  border: 1px solid #1f2937;
  padding: 8px 10px;
  font-size: 11px;
`;

export const TradingBox = styled.div`
  background-color: #1e293b;
  border: 1px solid #475569;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const DemandCard = styled.div`
  background-color: #1e293b;
  border: 2px solid #334155;
  padding: 16px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const ActiveContractCard = styled.div`
  background-color: #172554;
  border: 2px solid #1d4ed8;
  padding: 14px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

export const TenderCard = styled.div<{ $canBid: boolean }>`
  background-color: #0f172a;
  border: 2px solid ${({ $canBid }) => ($canBid ? '#0284c7' : '#334155')};
  padding: 16px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const ActiveTenderCard = styled.div`
  background-color: #064e3b;
  border: 2px solid #059669;
  padding: 14px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

export const TakeoverCard = styled.div<{ $isControlled?: boolean; $isMerged?: boolean; $isLiquidated?: boolean }>`
  background-color: ${({ $isControlled, $isMerged, $isLiquidated }) =>
    $isLiquidated ? '#1c1917' : $isMerged ? '#1e1b4b' : $isControlled ? '#052e16' : '#0f172a'};
  border: 2px solid ${({ $isControlled, $isMerged, $isLiquidated }) =>
    $isLiquidated ? '#ef4444' : $isMerged ? '#6366f1' : $isControlled ? '#22c55e' : '#334155'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.2s ease-in-out;
`;

export const ControlBar = styled.div`
  width: 100%;
  height: 12px;
  background-color: #020617;
  border: 1px solid #334155;
  position: relative;
  overflow: hidden;
`;

export const ControlProgress = styled.div<{ $percentage: number; $isControlled?: boolean }>`
  height: 100%;
  width: ${({ $percentage }) => Math.min(100, Math.max(0, $percentage))}%;
  background: ${({ $isControlled, $percentage }) =>
    $isControlled
      ? 'linear-gradient(90deg, #16a34a, #22c55e)'
      : $percentage >= 25
      ? 'linear-gradient(90deg, #ea580c, #f97316)'
      : $percentage >= 10
      ? 'linear-gradient(90deg, #d97706, #f59e0b)'
      : 'linear-gradient(90deg, #0284c7, #38bdf8)'};
  transition: width 0.3s ease;
`;

export const EspionageCard = styled.div`
  background-color: #1e1b4b;
  border: 2px solid #6366f1;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

