import React, { useState } from 'react';
import type { Employee } from '@/Shared/Types';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import {
  Container,
  RoleItem,
  RoleInfo,
  RoleTitle,
  RoleMeta,
  RoleSalary,
  LockBadge,
} from './style';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { Lock, Award } from 'lucide-react';

export interface PromotionRoleSelectorProps {
  currentRole: Employee['role'];
  currentSalary: number;
  companyLevel: number;
  companyCash: number;
  onSelectRole: (newRole: Employee['role'], newSalary: number) => void;
  onCancel: () => void;
}

interface RoleHierarchyConfig {
  role: Employee['role'];
  minCompanyLevel: number;
  salaryMultiplier: number;
  baseMinSalary: number;
}

const ROLE_HIERARCHY: RoleHierarchyConfig[] = [
  { role: 'estagiario', minCompanyLevel: 1, salaryMultiplier: 1.0, baseMinSalary: 1200 },
  { role: 'auxiliar', minCompanyLevel: 1, salaryMultiplier: 1.25, baseMinSalary: 1800 },
  { role: 'assistente', minCompanyLevel: 1, salaryMultiplier: 1.5, baseMinSalary: 2500 },
  { role: 'analista', minCompanyLevel: 2, salaryMultiplier: 1.9, baseMinSalary: 3800 },
  { role: 'coordenador', minCompanyLevel: 2, salaryMultiplier: 2.4, baseMinSalary: 5500 },
  { role: 'supervisor', minCompanyLevel: 3, salaryMultiplier: 3.0, baseMinSalary: 7500 },
  { role: 'gerente', minCompanyLevel: 3, salaryMultiplier: 3.8, baseMinSalary: 10500 },
  { role: 'diretor', minCompanyLevel: 4, salaryMultiplier: 5.0, baseMinSalary: 16000 },
  { role: 'vice_presidente', minCompanyLevel: 5, salaryMultiplier: 7.0, baseMinSalary: 25000 },
];

export const PromotionRoleSelector: React.FC<PromotionRoleSelectorProps> = ({
  currentRole,
  currentSalary,
  companyLevel,
  companyCash,
  onSelectRole,
  onCancel,
}) => {
  const currentIndex = ROLE_HIERARCHY.findIndex((r) => r.role === currentRole);
  const [selectedRole, setSelectedRole] = useState<Employee['role'] | null>(null);

  const calculateSalaryForRole = (config: RoleHierarchyConfig, idx: number) => {
    if (idx <= currentIndex) return currentSalary;
    const steps = idx - currentIndex;
    const steppedSalary = Math.round(currentSalary * Math.pow(1.25, steps));
    return Math.max(config.baseMinSalary, steppedSalary);
  };

  const handleConfirm = () => {
    if (!selectedRole) return;
    const targetIdx = ROLE_HIERARCHY.findIndex((r) => r.role === selectedRole);
    if (targetIdx <= currentIndex) return;
    const config = ROLE_HIERARCHY[targetIdx];
    const newSal = calculateSalaryForRole(config, targetIdx);
    onSelectRole(selectedRole, newSal);
  };

  return (
    <div className="flex flex-col gap-3 font-pixel">
      <div className="flex items-center justify-between pb-2 border-b border-slate-700">
        <span className="text-[11px] text-yellow-400 font-bold flex items-center gap-1">
          <Award size={14} /> Selecionar Cargo de Promoção
        </span>
        <span className="text-[9px] text-slate-400">
          Nível da Empresa: {companyLevel}
        </span>
      </div>

      <Container>
        {ROLE_HIERARCHY.map((cfg, idx) => {
          const isCurrent = cfg.role === currentRole;
          const isLower = idx < currentIndex;
          const isLevelLocked = companyLevel < cfg.minCompanyLevel;
          const calculatedSalary = calculateSalaryForRole(cfg, idx);
          const isCashLocked = !isCurrent && !isLower && companyCash < calculatedSalary;
          const isLocked = isCurrent || isLower || isLevelLocked || isCashLocked;
          const isSelected = selectedRole === cfg.role;

          let lockReason = '';
          if (isCurrent) lockReason = 'Cargo Atual';
          else if (isLower) lockReason = 'Inferior';
          else if (isLevelLocked) lockReason = `Requer Nv. ${cfg.minCompanyLevel}`;
          else if (isCashLocked) lockReason = 'Caixa Insuficiente';

          return (
            <RoleItem
              key={cfg.role}
              $isCurrent={isCurrent}
              $isLocked={isLocked}
              $isSelected={isSelected}
              onClick={() => {
                if (!isLocked) {
                  setSelectedRole(cfg.role);
                }
              }}
            >
              <RoleInfo>
                <div className="flex items-center gap-2">
                  <RoleTitle $isCurrent={isCurrent}>
                    {getRoleTitle(cfg.role)}
                  </RoleTitle>
                  {isLocked && (
                    <LockBadge>
                      <Lock size={10} className="inline mr-1" />
                      {lockReason}
                    </LockBadge>
                  )}
                </div>
                <RoleMeta>
                  Nível mínimo: {cfg.minCompanyLevel} • Reajuste:{' '}
                  {isLower || isCurrent
                    ? 'Manter'
                    : `+${Math.round(((calculatedSalary - currentSalary) / currentSalary) * 100)}%`}
                </RoleMeta>
              </RoleInfo>

              <div className="text-right">
                <RoleSalary>{formatCurrency(Math.round(calculatedSalary / 22))}/dia</RoleSalary>
                <span className="text-[10px] text-slate-400 font-mono block">({formatCurrency(calculatedSalary)}/mês)</span>
              </div>
            </RoleItem>
          );
        })}
      </Container>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-700">
        <PixelButton variant="secondary" size="sm" onClick={onCancel}>
          Cancelar
        </PixelButton>
        <PixelButton
          variant="success"
          size="sm"
          disabled={!selectedRole}
          onClick={handleConfirm}
        >
          Confirmar Promoção
        </PixelButton>
      </div>
    </div>
  );
};
