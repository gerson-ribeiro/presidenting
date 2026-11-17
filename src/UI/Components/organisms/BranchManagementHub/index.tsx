import React, { useState } from 'react';
import { Lock, MapPin, PlusCircle } from 'lucide-react';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { BranchCard } from '@/UI/Components/molecules/BranchCard';
import {
  BRANCH_FOCUS_METADATA,
  BRANCH_REGIONS_CATALOG,
} from '@/Shared/Constants/branchCatalog';
import {
  calculateBranchClosurePenalty,
  canOpenBranch,
} from '@/GameEngine/Branches/branchEngine';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type {
  BranchOffice,
  BranchOperationalFocus,
  Employee,
} from '@/Shared/Types';
import {
  ActiveBranchesGrid,
  HubContainer,
  RegionCard,
  RegionsCatalogGrid,
  SummaryBanner,
} from './style';

export interface BranchManagementHubProps {
  branches: BranchOffice[];
  companyLevel: number;
  cash: number;
  maxBranchesAllowed: number;
  salesDemandBonusPct: number;
  eligibleManagers: Employee[];
  allEmployees: Employee[];
  onOpenBranch: (
    regionId: string,
    focus: BranchOperationalFocus,
    managerEmployeeId: string | null
  ) => void;
  onChangeFocus: (branchId: string, focus: BranchOperationalFocus) => void;
  onAssignManager: (branchId: string, employeeId: string | null) => void;
  onCloseBranch: (branchId: string) => void;
}

export const BranchManagementHub: React.FC<BranchManagementHubProps> = ({
  branches,
  companyLevel,
  cash,
  maxBranchesAllowed,
  salesDemandBonusPct,
  eligibleManagers,
  allEmployees,
  onOpenBranch,
  onChangeFocus,
  onAssignManager,
  onCloseBranch,
}) => {
  const [selectedFocusByRegion, setSelectedFocusByRegion] = useState<
    Record<string, BranchOperationalFocus>
  >({});
  const [selectedManagerByRegion, setSelectedManagerByRegion] = useState<
    Record<string, string>
  >({});

  const totalDailyFixed = branches.reduce((acc, b) => acc + b.dailyFixedCost, 0);
  const totalLastProfit = branches.reduce((acc, b) => acc + b.lastDayProfit, 0);

  return (
    <HubContainer>
      <SummaryBanner>
        <div>
          <div className="font-screen text-sm text-slate-400">Unidades Regionais</div>
          <div className="font-pixel text-sm text-sky-300">
            {branches.length} / {maxBranchesAllowed} Filiais
          </div>
        </div>
        <div>
          <div className="font-screen text-sm text-slate-400">Custo Fixo Diário</div>
          <div className="font-pixel text-sm text-amber-300">
            {formatCurrency(totalDailyFixed)}/dia
          </div>
        </div>
        <div>
          <div className="font-screen text-sm text-slate-400">Lucro Último Dia</div>
          <div
            className={`font-pixel text-sm ${
              totalLastProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(totalLastProfit)}
          </div>
        </div>
        <div>
          <div className="font-screen text-sm text-slate-400">Bônus Comercial na Sede</div>
          <div className="font-pixel text-sm text-emerald-300">+{salesDemandBonusPct}% Demanda</div>
        </div>
      </SummaryBanner>

      {branches.length > 0 && (
        <PixelCard title={`🗺️ Filiais em Operação (${branches.length})`}>
          <ActiveBranchesGrid>
            {branches.map((branch) => {
              const currentManager =
                allEmployees.find((e) => e.id === branch.managerEmployeeId) ?? null;
              return (
                <BranchCard
                  key={branch.id}
                  branch={branch}
                  eligibleManagers={eligibleManagers}
                  currentManager={currentManager}
                  closurePenalty={calculateBranchClosurePenalty(branch)}
                  onChangeFocus={onChangeFocus}
                  onAssignManager={onAssignManager}
                  onCloseBranch={onCloseBranch}
                />
              );
            })}
          </ActiveBranchesGrid>
        </PixelCard>
      )}

      <PixelCard title="📍 Catálogo de Expansão Regional">
        {companyLevel < 2 && (
          <div className="mb-4 flex items-center gap-2 bg-amber-950/50 border-2 border-amber-600/70 p-3 text-amber-200 font-screen text-base">
            <Lock size={16} className="shrink-0 text-amber-400" />
            Sua empresa ainda está no Nível {companyLevel}. Abertura de filiais desbloqueia a partir do Nível 2!
          </div>
        )}

        <RegionsCatalogGrid>
          {BRANCH_REGIONS_CATALOG.map((region) => {
            const isAlreadyOpen = branches.some((b) => b.regionId === region.id);
            const validation = canOpenBranch({
              companyLevel,
              cash,
              existingBranches: branches,
              regionId: region.id,
            });

            const chosenFocus = selectedFocusByRegion[region.id] ?? region.suggestedFocus;
            const chosenManager = selectedManagerByRegion[region.id] || null;

            return (
              <RegionCard key={region.id} $locked={!validation.allowed}>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-pixel text-xs text-sky-300">
                        {region.icon} {region.city} ({region.state})
                      </h4>
                      <div className="font-screen text-sm text-amber-300 mt-0.5">
                        {region.nickname}
                      </div>
                    </div>
                    <PixelBadge variant={isAlreadyOpen ? 'success' : 'info'}>
                      {isAlreadyOpen ? 'ABERTA' : `NV ${region.requiredCompanyLevel}+`}
                    </PixelBadge>
                  </div>

                  <p className="font-screen text-sm text-slate-300">{region.description}</p>
                  <p className="font-screen text-sm italic text-slate-400">
                    "{region.humorousFlavor}"
                  </p>

                  <div className="grid grid-cols-2 gap-2 bg-slate-950/70 p-2 border border-slate-800 font-screen text-sm">
                    <div>
                      <span className="text-slate-400">Abertura:</span>{' '}
                      <span className="text-rose-300">{formatCurrency(region.openingCost)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Fixo/dia:</span>{' '}
                      <span className="text-amber-300">{formatCurrency(region.dailyFixedCost)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Base/dia:</span>{' '}
                      <span className="text-emerald-300">{formatCurrency(region.baseDailyRevenue)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Sugestão:</span>{' '}
                      <span className="text-sky-300">
                        {BRANCH_FOCUS_METADATA[region.suggestedFocus].shortLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {!isAlreadyOpen && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="grid grid-cols-1 gap-2">
                      <select
                        aria-label={`Foco inicial para ${region.city}`}
                        className="bg-slate-900 text-slate-100 border border-slate-700 px-2 py-1 font-screen text-sm"
                        value={chosenFocus}
                        onChange={(e) =>
                          setSelectedFocusByRegion((prev) => ({
                            ...prev,
                            [region.id]: e.target.value as BranchOperationalFocus,
                          }))
                        }
                      >
                        <option value="producao">🏭 Foco: Produção</option>
                        <option value="vendas">💼 Foco: Vendas</option>
                        <option value="pd_suporte">🔬 Foco: P&D / Suporte</option>
                      </select>

                      <select
                        aria-label={`Gerente inicial para ${region.city}`}
                        className="bg-slate-900 text-slate-100 border border-slate-700 px-2 py-1 font-screen text-sm"
                        value={chosenManager || ''}
                        onChange={(e) =>
                          setSelectedManagerByRegion((prev) => ({
                            ...prev,
                            [region.id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Sem gerente inicial (abrir acéfala)</option>
                        {eligibleManagers.map((mgr) => (
                          <option key={mgr.id} value={mgr.id}>
                            Líder: {mgr.name} ({mgr.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    {!validation.allowed && validation.reason && (
                      <div className="font-screen text-sm text-rose-400 flex items-center gap-1">
                        <MapPin size={12} className="shrink-0" />
                        {validation.reason}
                      </div>
                    )}

                    <PixelButton
                      variant="primary"
                      size="sm"
                      className="w-full"
                      disabled={!validation.allowed}
                      onClick={() => onOpenBranch(region.id, chosenFocus, chosenManager)}
                    >
                      <PlusCircle size={13} className="inline mr-1" />
                      Abrir Filial ({formatCurrency(region.openingCost)})
                    </PixelButton>
                  </div>
                )}
              </RegionCard>
            );
          })}
        </RegionsCatalogGrid>
      </PixelCard>
    </HubContainer>
  );
};
