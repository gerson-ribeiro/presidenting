import React from 'react';
import { Building2, Map } from 'lucide-react';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { SwitcherBar, SwitcherButtons, SwitcherMeta, SwitcherTab } from './style';

export interface OfficeUnitSwitcherProps {
  activeView: 'hq' | 'branches';
  onChangeView: (view: 'hq' | 'branches') => void;
  branchesCount: number;
  maxBranchesAllowed: number;
  hasCrisisBranch?: boolean;
  companyLevel: number;
}

export const OfficeUnitSwitcher: React.FC<OfficeUnitSwitcherProps> = ({
  activeView,
  onChangeView,
  branchesCount,
  maxBranchesAllowed,
  hasCrisisBranch,
  companyLevel,
}) => {
  return (
    <SwitcherBar>
      <SwitcherButtons>
        <SwitcherTab
          type="button"
          $active={activeView === 'hq'}
          onClick={() => onChangeView('hq')}
        >
          <Building2 size={14} />
          🏢 Sede Principal
        </SwitcherTab>
        <SwitcherTab
          type="button"
          $active={activeView === 'branches'}
          $hasAlert={hasCrisisBranch}
          onClick={() => onChangeView('branches')}
        >
          <Map size={14} />
          🗺️ Filiais & Expansão ({branchesCount}/{maxBranchesAllowed})
          {hasCrisisBranch && <PixelBadge variant="danger">CRISE</PixelBadge>}
        </SwitcherTab>
      </SwitcherButtons>

      <SwitcherMeta>
        {companyLevel < 2
          ? 'Nível 2 desbloqueia expansão regional'
          : `Capacidade multi-unidade: ${branchesCount} de ${maxBranchesAllowed} filiais`}
      </SwitcherMeta>
    </SwitcherBar>
  );
};
