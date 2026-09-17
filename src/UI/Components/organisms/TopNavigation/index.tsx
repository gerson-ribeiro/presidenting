import React from 'react';
import {
  NavHeader,
  TopSection,
  CompanyInfo,
  CompanyTitle,
  LevelBadge,
  TabBar,
  TabButton,
} from './style';
import { MoneyDisplay } from '@/UI/Components/molecules/MoneyDisplay';
import { TimeController } from '@/UI/Components/molecules/TimeController';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import type { GameSpeed, GameTime, PresidentCustomization } from '@/Shared/Types';
import { Building2, DollarSign, Users, Package, Scale, Briefcase } from 'lucide-react';

export interface TopNavigationProps {
  companyName: string;
  president?: PresidentCustomization;
  companyLevel: number;
  cash: number;
  totalDebt: number;
  time: GameTime;
  speed: GameSpeed;
  activeTab: 'office' | 'finance' | 'employees' | 'products' | 'legal';
  onSetSpeed: (speed: GameSpeed) => void;
  onSelectTab: (tab: 'office' | 'finance' | 'employees' | 'products' | 'legal') => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  companyName,
  president,
  companyLevel,
  cash,
  totalDebt,
  time,
  speed,
  activeTab,
  onSetSpeed,
  onSelectTab,
}) => {
  const presidentMood = cash < 0 ? 'stressed' : cash > 45000 ? 'happy' : 'normal';

  return (
    <NavHeader>
      <TopSection>
        <CompanyInfo>
          {president && (
            <PixelAvatar
              customization={president}
              size={36}
              mood={presidentMood}
              title={`${president.name} (Presidente)`}
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <CompanyTitle>
                <Briefcase className="text-amber-400" size={16} />
                {companyName}
              </CompanyTitle>
              <LevelBadge>LVL {companyLevel}</LevelBadge>
            </div>
            {president && (
              <span className="font-screen text-[10px] text-amber-300 block">
                Presidência: {president.name}
              </span>
            )}
          </div>
        </CompanyInfo>

        <MoneyDisplay cash={cash} totalDebt={totalDebt} />

        <TimeController time={time} speed={speed} onSetSpeed={onSetSpeed} />
      </TopSection>

      <TabBar>
        <TabButton $isActive={activeTab === 'office'} onClick={() => onSelectTab('office')}>
          <Building2 size={14} />
          Escritório
        </TabButton>
        <TabButton $isActive={activeTab === 'finance'} onClick={() => onSelectTab('finance')}>
          <DollarSign size={14} />
          Finanças
        </TabButton>
        <TabButton $isActive={activeTab === 'employees'} onClick={() => onSelectTab('employees')}>
          <Users size={14} />
          Equipe & RH
        </TabButton>
        <TabButton $isActive={activeTab === 'products'} onClick={() => onSelectTab('products')}>
          <Package size={14} />
          Produtos & Vendas
        </TabButton>
        <TabButton $isActive={activeTab === 'legal'} onClick={() => onSelectTab('legal')}>
          <Scale size={14} />
          Jurídico CLT
        </TabButton>
      </TabBar>
    </NavHeader>
  );
};
