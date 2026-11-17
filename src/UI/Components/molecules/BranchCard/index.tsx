import React from 'react';
import { AlertTriangle, Trash2, UserCheck } from 'lucide-react';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { BRANCH_FOCUS_METADATA } from '@/Shared/Constants/branchCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type { BranchOffice, BranchOperationalFocus, Employee } from '@/Shared/Types';
import {
  CardFooter,
  CardHeader,
  CardWrapper,
  ControlRow,
  MetricBox,
  MetricsGrid,
  RetroSelect,
} from './style';

export interface BranchCardProps {
  branch: BranchOffice;
  eligibleManagers: Employee[];
  currentManager: Employee | null;
  closurePenalty: number;
  onChangeFocus: (branchId: string, focus: BranchOperationalFocus) => void;
  onAssignManager: (branchId: string, employeeId: string | null) => void;
  onCloseBranch: (branchId: string) => void;
}

export const BranchCard: React.FC<BranchCardProps> = ({
  branch,
  eligibleManagers,
  currentManager,
  closurePenalty,
  onChangeFocus,
  onAssignManager,
  onCloseBranch,
}) => {
  const isCrisis = branch.status === 'crisis';
  const focusMeta = BRANCH_FOCUS_METADATA[branch.focus];

  return (
    <CardWrapper $isCrisis={isCrisis}>
      <CardHeader>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-pixel text-xs text-sky-300">
              {focusMeta.icon} {branch.name}
            </h4>
            <PixelBadge variant={isCrisis ? 'danger' : 'success'}>
              {isCrisis ? 'CRISE' : 'ATIVA'}
            </PixelBadge>
          </div>
          <p className="font-screen text-sm text-slate-400 mt-0.5">
            {branch.city}/{branch.state} • {branch.daysOpen} dia(s) operando • Eficiência: {branch.lastDayEfficiency}%
          </p>
        </div>

        <div className="text-right">
          <div className="font-screen text-xs text-slate-400">Último Lucro</div>
          <div
            className={`font-pixel text-xs ${
              branch.lastDayProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(branch.lastDayProfit)}
          </div>
        </div>
      </CardHeader>

      <MetricsGrid>
        <MetricBox>
          <div className="font-screen text-xs text-slate-400">Saúde</div>
          <div className="font-pixel text-xs text-emerald-300">{branch.health}%</div>
        </MetricBox>
        <MetricBox>
          <div className="font-screen text-xs text-slate-400">Moral</div>
          <div className="font-pixel text-xs text-sky-300">{branch.morale}%</div>
        </MetricBox>
        <MetricBox>
          <div className="font-screen text-xs text-slate-400">Caos</div>
          <div
            className={`font-pixel text-xs ${
              branch.chaosLevel >= 60 ? 'text-rose-400' : 'text-amber-300'
            }`}
          >
            {branch.chaosLevel}%
          </div>
        </MetricBox>
      </MetricsGrid>

      {!currentManager && (
        <div className="flex items-center gap-2 bg-rose-950/50 border border-rose-700/70 px-2.5 py-1.5 text-rose-200 font-screen text-sm">
          <AlertTriangle size={14} className="shrink-0 text-rose-400" />
          Sem gerente local! Eficiência reduzida e risco de caos crescente.
        </div>
      )}

      {branch.lastIncidentSummary && (
        <div className="bg-amber-950/40 border border-amber-700/60 px-2.5 py-1.5 text-amber-200 font-screen text-sm">
          Último incidente: {branch.lastIncidentSummary}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ControlRow>
          <label className="font-screen text-sm text-slate-300" htmlFor={`focus-${branch.id}`}>
            Foco Operacional
          </label>
          <RetroSelect
            id={`focus-${branch.id}`}
            aria-label={`Foco operacional de ${branch.name}`}
            value={branch.focus}
            onChange={(e) => onChangeFocus(branch.id, e.target.value as BranchOperationalFocus)}
          >
            <option value="producao">🏭 Produção Regional</option>
            <option value="vendas">💼 Vendas & Expansão</option>
            <option value="pd_suporte">🔬 P&D / Suporte</option>
          </RetroSelect>
        </ControlRow>

        <ControlRow>
          <label className="font-screen text-sm text-slate-300" htmlFor={`mgr-${branch.id}`}>
            <UserCheck size={12} className="inline mr-1" />
            Gerente Responsável
          </label>
          <RetroSelect
            id={`mgr-${branch.id}`}
            aria-label={`Gerente responsável por ${branch.name}`}
            value={branch.managerEmployeeId || ''}
            onChange={(e) => onAssignManager(branch.id, e.target.value || null)}
          >
            <option value="">-- Sem Gerente (Recolher à Sede) --</option>
            {currentManager && (
              <option value={currentManager.id}>
                {currentManager.name} ({currentManager.role}) — Atual
              </option>
            )}
            {eligibleManagers
              .filter((m) => m.id !== currentManager?.id)
              .map((mgr) => (
                <option key={mgr.id} value={mgr.id}>
                  {mgr.name} ({mgr.role})
                </option>
              ))}
          </RetroSelect>
        </ControlRow>
      </div>

      <CardFooter>
        <div className="font-screen text-sm text-slate-400">
          Fixo diário: <span className="text-amber-300">{formatCurrency(branch.dailyFixedCost)}/dia</span>
        </div>
        <PixelButton
          variant="danger"
          size="sm"
          onClick={() => onCloseBranch(branch.id)}
          title={`Encerrar filial (multa contratual de ${formatCurrency(closurePenalty)})`}
        >
          <Trash2 size={12} className="inline mr-1" />
          Encerrar ({formatCurrency(closurePenalty)})
        </PixelButton>
      </CardFooter>
    </CardWrapper>
  );
};
