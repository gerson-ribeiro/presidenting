import React from 'react';
import {
  CardWrapper,
  TopRow,
  NameText,
  RoleText,
  ThoughtBubble,
  StatBarContainer,
  StatRow,
  ProgressBar,
} from './style';
import type { Employee } from '@/Shared/Types';
import { getRoleTitle, getStatusBadge, formatCurrency } from '@/Shared/Utils/formatters';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';

export interface EmployeeCardProps {
  employee: Employee;
  selected?: boolean;
  branchLabel?: string;
  onSelect?: () => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({
  employee,
  selected,
  branchLabel,
  onSelect,
}) => {
  const badge = getStatusBadge(employee.status);

  return (
    <CardWrapper $selected={selected} onClick={onSelect}>
      <TopRow>
        <div className="flex items-center gap-2.5">
          <PixelAvatar seed={employee.avatarSeed} morale={employee.morale} size={36} />
          <div>
            <NameText>{employee.name}</NameText>
            <RoleText>{getRoleTitle(employee.role)} ({employee.department})</RoleText>
            {branchLabel && (
              <div className="font-screen text-xs text-amber-300 mt-0.5">
                {branchLabel}
              </div>
            )}
          </div>
        </div>
        <PixelBadge>{badge.label}</PixelBadge>
      </TopRow>

      <ThoughtBubble>"{employee.currentThought}"</ThoughtBubble>

      <StatBarContainer>
        <StatRow>
          <span>Moral ({employee.morale}%)</span>
          <span>Produtividade ({employee.productivity}%)</span>
        </StatRow>
        <ProgressBar
          $val={employee.morale}
          $color={employee.morale > 60 ? '#10b981' : employee.morale > 30 ? '#f59e0b' : '#ef4444'}
        />
      </StatBarContainer>

      <div className="flex justify-between items-center text-xs font-mono text-slate-400 pt-1 border-t border-slate-800">
        <span>Diária CLT: <strong className="text-emerald-400">{formatCurrency(Math.round(employee.salary / 22))}/dia</strong></span>
        <span>{employee.workstationId ? 'Com Mesa' : 'Sem Estação!'}</span>
      </div>
    </CardWrapper>
  );
};
