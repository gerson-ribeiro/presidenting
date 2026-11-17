import styled from 'styled-components';

export const NewspaperContainer = styled.div`
  background-color: #fcf8e3;
  color: #1a1a1a;
  padding: 16px;
  border: 3px solid #78350f;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  font-family: 'VT323', monospace;
  max-height: 85vh;
  overflow-y: auto;
`;

export const NewspaperHeader = styled.header`
  text-align: center;
  border-bottom: 3px double #78350f;
  padding-bottom: 12px;
  margin-bottom: 14px;
`;

export const NewspaperTitle = styled.h1`
  font-family: 'Press Start 2P', monospace;
  font-size: 16px;
  color: #78350f;
  letter-spacing: 1px;
  margin: 0 0 6px 0;
  text-transform: uppercase;
`;

export const NewspaperMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Silkscreen', monospace;
  font-size: 10px;
  color: #92400e;
  border-top: 1px solid #d97706;
  border-bottom: 1px solid #d97706;
  padding: 4px 6px;
  margin-top: 4px;
`;

export const TickerTape = styled.div`
  background-color: #1e293b;
  color: #f8fafc;
  padding: 6px 10px;
  border-radius: 2px;
  margin-bottom: 14px;
  display: flex;
  gap: 12px;
  overflow-x: auto;
  border: 2px solid #0f172a;
`;

export const TickerItem = styled.div`
  font-family: 'Silkscreen', monospace;
  font-size: 11px;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const MainHeadlineCard = styled.div`
  background-color: #fef3c7;
  border: 2px solid #b45309;
  padding: 14px;
  margin-bottom: 14px;
`;

export const MainHeadlineTitle = styled.h2`
  font-family: 'Press Start 2P', monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #451a03;
  margin: 0 0 8px 0;
`;

export const HeadlineBody = styled.p`
  font-family: 'VT323', monospace;
  font-size: 17px;
  line-height: 1.35;
  color: #292524;
  margin: 0;
`;

export const SecondaryNewsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
`;

export const NewsCard = styled.div`
  background-color: #fffbeb;
  border: 1px solid #d97706;
  padding: 10px 12px;
`;

export const NewsCardTitle = styled.h3`
  font-family: 'Silkscreen', monospace;
  font-size: 11px;
  color: #78350f;
  margin: 0 0 4px 0;
`;

export const NewsCardBody = styled.p`
  font-family: 'VT323', monospace;
  font-size: 15px;
  line-height: 1.3;
  color: #44403c;
  margin: 0;
`;

export const PortfolioSummarySection = styled.div`
  background-color: #e0e7ff;
  border: 2px solid #3730a3;
  padding: 12px;
  margin-bottom: 16px;
`;

export const PortfolioTitle = styled.h4`
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #312e81;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const ActionsBar = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  border-top: 2px dashed #b45309;
  padding-top: 14px;
`;
