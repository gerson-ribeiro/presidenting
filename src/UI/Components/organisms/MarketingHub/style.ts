import styled from 'styled-components';

export const MarketingContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const ActiveCampaignBanner = styled.div`
  background: linear-gradient(135deg, #1e1b4b 0%, #064e3b 100%);
  border: 2px solid #10b981;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

export const CampaignGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
`;

export const CampaignCard = styled.div<{ $isActive: boolean }>`
  background-color: #0f172a;
  border: 2px solid ${({ $isActive }) => ($isActive ? '#10b981' : '#38bdf8')};
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  box-shadow: -2px 0 0 0 #000, 2px 0 0 0 #000, 0 -2px 0 0 #000, 0 2px 0 0 #000;
`;

export const DelegationBox = styled.div`
  background-color: #0f172a;
  border: 2px solid #8b5cf6;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;
