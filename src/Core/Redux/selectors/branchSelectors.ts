import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/Core/Redux/store';
import { getMaxBranchesForLevel } from '@/GameEngine/Branches/branchEngine';
import {
  BRANCH_SALES_BONUS_MAX_PCT,
  BRANCH_SALES_BONUS_PER_UNIT_PCT,
} from '@/Shared/Constants/branchCatalog';
import type { BranchOffice } from '@/Shared/Types';

const EMPTY_BRANCHES: BranchOffice[] = [];

export const selectBranches = (state: RootState): BranchOffice[] =>
  state.company.branches ?? EMPTY_BRANCHES;

export const selectCompanyLevel = (state: RootState): number => state.company.level;

export const selectMaxBranchesAllowed = createSelector(
  [selectCompanyLevel],
  (level) => getMaxBranchesForLevel(level)
);

export const selectBranchesDailyFixedCost = createSelector([selectBranches], (branches) =>
  branches.reduce((acc, branch) => acc + branch.dailyFixedCost, 0)
);

export const selectBranchSalesDemandBonusPct = createSelector([selectBranches], (branches) => {
  const healthySalesCount = branches.filter(
    (b) => b.focus === 'vendas' && b.status === 'active'
  ).length;
  return Math.min(BRANCH_SALES_BONUS_MAX_PCT, healthySalesCount * BRANCH_SALES_BONUS_PER_UNIT_PCT);
});

export const selectEmployeeManagedBranchMap = createSelector([selectBranches], (branches) => {
  const map: Record<string, BranchOffice> = {};
  branches.forEach((branch) => {
    if (branch.managerEmployeeId) {
      map[branch.managerEmployeeId] = branch;
    }
  });
  return map;
});
