import { useCallback, useMemo, useState } from 'react';
import { useStore } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/Core/Hooks/useRedux';
import type { RootState } from '@/Core/Redux/store';
import {
  addXP,
  assignBranchManager,
  assignWorkstation,
  closeBranch,
  openBranch,
  setBranchFocus,
  updateReputation,
} from '@/Core/Redux/slices/companySlice';
import { setEmployeeWorkstation } from '@/Core/Redux/slices/employeeSlice';
import { addExpense } from '@/Core/Redux/slices/financeSlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';
import {
  selectBranches,
  selectBranchesDailyFixedCost,
  selectBranchSalesDemandBonusPct,
  selectEmployeeManagedBranchMap,
  selectMaxBranchesAllowed,
} from '@/Core/Redux/selectors/branchSelectors';
import {
  calculateBranchClosurePenalty,
  canAssignBranchManager,
  canOpenBranch,
  getRegionById,
} from '@/GameEngine/Branches/branchEngine';
import {
  BRANCH_FOCUS_METADATA,
  BRANCH_OPENING_REPUTATION_REWARD,
  BRANCH_OPENING_XP_REWARD,
} from '@/Shared/Constants/branchCatalog';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type { BranchOffice, BranchOperationalFocus } from '@/Shared/Types';

export const useBranchManagement = (persistGame: () => void) => {
  const dispatch = useAppDispatch();
  const reduxStore = useStore<RootState>();
  const [officeUnitView, setOfficeUnitView] = useState<'hq' | 'branches'>('hq');

  const company = useAppSelector((state) => state.company);
  const employee = useAppSelector((state) => state.employee);
  const game = useAppSelector((state) => state.game);
  const market = useAppSelector((state) => state.market);

  const branches = useAppSelector(selectBranches);
  const maxBranchesAllowed = useAppSelector(selectMaxBranchesAllowed);
  const branchesDailyFixedCost = useAppSelector(selectBranchesDailyFixedCost);
  const salesDemandBonusPct = useAppSelector(selectBranchSalesDemandBonusPct);
  const managedBranchMap = useAppSelector(selectEmployeeManagedBranchMap);

  const activeConsultingEmployeeIds = useMemo(
    () => (market?.activeConsulting || []).map((c) => c.assignedEmployeeId),
    [market?.activeConsulting]
  );

  const eligibleManagers = useMemo(
    () =>
      employee.employees.filter(
        (emp) =>
          canAssignBranchManager({
            employee: emp,
            activeConsultingEmployeeIds,
          }).allowed
      ),
    [employee.employees, activeConsultingEmployeeIds]
  );

  const releaseEmployeeHqDesk = useCallback(
    (empId: string) => {
      const emp = employee.employees.find((e) => e.id === empId);
      if (emp?.workstationId) {
        dispatch(assignWorkstation({ workstationId: emp.workstationId, employeeId: null }));
        dispatch(setEmployeeWorkstation({ employeeId: empId, workstationId: null }));
      }
    },
    [dispatch, employee.employees]
  );

  const recallEmployeeToHqDesk = useCallback(
    (empId: string) => {
      const freeDesk = company.workstations.find((w) => !w.assignedEmployeeId && !w.isBroken);
      if (freeDesk) {
        dispatch(assignWorkstation({ workstationId: freeDesk.id, employeeId: empId }));
        dispatch(setEmployeeWorkstation({ employeeId: empId, workstationId: freeDesk.id }));
      } else {
        dispatch(setEmployeeWorkstation({ employeeId: empId, workstationId: null }));
      }
    },
    [dispatch, company.workstations]
  );

  const handleAssignBranchManager = useCallback(
    (branchId: string, employeeId: string | null) => {
      const branch = branches.find((b) => b.id === branchId);
      if (!branch) return;

      const previousManagerId = branch.managerEmployeeId;
      if (previousManagerId === employeeId) return;

      if (employeeId !== null) {
        const candidate = employee.employees.find((e) => e.id === employeeId);
        if (!candidate) return;
        const validation = canAssignBranchManager({
          employee: candidate,
          activeConsultingEmployeeIds,
        });
        if (!validation.allowed) {
          soundEngine.play('error_buzzer');
          dispatch(
            addNotification({
              time: { day: game.time.day, hour: game.time.hour },
              title: 'Alocação Bloqueada',
              message: validation.reason || 'Colaborador inelegível para gerência regional.',
              type: 'danger',
            })
          );
          return;
        }
        releaseEmployeeHqDesk(employeeId);
      }

      if (previousManagerId && previousManagerId !== employeeId) {
        recallEmployeeToHqDesk(previousManagerId);
      }

      dispatch(assignBranchManager({ branchId, employeeId }));
      soundEngine.play('bip_click');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: employeeId ? `Gerente Designado: ${branch.name}` : `Gerente Recolhido: ${branch.name}`,
          message: employeeId
            ? 'Líder alocado à unidade regional e estação na Sede liberada.'
            : 'Gerente retornou à Sede. Filial operando sem liderança local!',
          type: employeeId ? 'success' : 'warning',
        })
      );
      persistGame();
    },
    [
      branches,
      employee.employees,
      activeConsultingEmployeeIds,
      releaseEmployeeHqDesk,
      recallEmployeeToHqDesk,
      dispatch,
      game.time,
      persistGame,
    ]
  );

  const handleOpenBranch = useCallback(
    (regionId: string, focus: BranchOperationalFocus, managerEmployeeId: string | null) => {
      const current = reduxStore.getState();
      const validation = canOpenBranch({
        companyLevel: current.company.level,
        cash: current.finance.cash,
        existingBranches: current.company.branches || [],
        regionId,
      });

      if (!validation.allowed) {
        soundEngine.play('error_buzzer');
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Expansão Bloqueada',
            message: validation.reason || 'Não foi possível abrir esta filial.',
            type: 'danger',
          })
        );
        return;
      }

      const region = getRegionById(regionId);
      if (!region) return;

      if (managerEmployeeId) {
        const mgr = employee.employees.find((e) => e.id === managerEmployeeId);
        if (
          !mgr ||
          !canAssignBranchManager({ employee: mgr, activeConsultingEmployeeIds }).allowed
        ) {
          soundEngine.play('error_buzzer');
          return;
        }
        releaseEmployeeHqDesk(managerEmployeeId);
      }

      dispatch(
        addExpense({
          amount: region.depositCost,
          category: 'aluguel',
          description: `[Filial ${region.city}] Caução imobiliária de abertura`,
          day: game.time.day,
          month: game.time.month,
        })
      );
      dispatch(
        addExpense({
          amount: region.furnitureCost,
          category: 'equipamentos',
          description: `[Filial ${region.city}] Mobília básica e infraestrutura inicial`,
          day: game.time.day,
          month: game.time.month,
        })
      );

      const newBranch: BranchOffice = {
        id: `branch-${region.id}`,
        regionId: region.id,
        name: `Filial ${region.city}`,
        city: region.city,
        state: region.state,
        focus,
        managerEmployeeId: null,
        health: 100,
        morale: 80,
        chaosLevel: 10,
        dailyFixedCost: region.dailyFixedCost,
        lastDayRevenue: 0,
        lastDayExpense: 0,
        lastDayProfit: 0,
        lastDayEfficiency: 100,
        daysOpen: 0,
        openedAtDay: game.time.day,
        lastSettledDay: 0,
        status: 'active',
      };

      dispatch(openBranch(newBranch));
      if (managerEmployeeId) {
        dispatch(assignBranchManager({ branchId: newBranch.id, employeeId: managerEmployeeId }));
      }
      dispatch(addXP(BRANCH_OPENING_XP_REWARD));
      dispatch(updateReputation(BRANCH_OPENING_REPUTATION_REWARD));
      soundEngine.play('ka_ching');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: `🗺️ Nova Filial Inaugurada: ${region.city} (${region.state})!`,
          message: `Unidade aberta no foco ${BRANCH_FOCUS_METADATA[focus].shortLabel}. +${BRANCH_OPENING_XP_REWARD} XP e +${BRANCH_OPENING_REPUTATION_REWARD} Reputação!`,
          type: 'success',
        })
      );
      persistGame();
    },
    [
      reduxStore,
      employee.employees,
      activeConsultingEmployeeIds,
      releaseEmployeeHqDesk,
      dispatch,
      game.time,
      persistGame,
    ]
  );

  const handleSetBranchFocus = useCallback(
    (branchId: string, focus: BranchOperationalFocus) => {
      dispatch(setBranchFocus({ branchId, focus }));
      soundEngine.play('bip_click');
      persistGame();
    },
    [dispatch, persistGame]
  );

  const handleCloseBranch = useCallback(
    (branchId: string) => {
      const current = reduxStore.getState();
      const branch = (current.company.branches || []).find((b) => b.id === branchId);
      if (!branch) return;

      const penalty = calculateBranchClosurePenalty(branch);
      dispatch(
        addExpense({
          amount: penalty,
          category: 'aluguel',
          description: `[Filial ${branch.city}] Multa contratual de encerramento de unidade`,
          day: game.time.day,
          month: game.time.month,
        })
      );

      if (branch.managerEmployeeId) {
        recallEmployeeToHqDesk(branch.managerEmployeeId);
      }

      dispatch(closeBranch({ branchId }));
      soundEngine.play('bip_click');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: `Filial Encerrada: ${branch.city}`,
          message: `Contrato rescindido com multa de ${formatCurrency(penalty)}.`,
          type: 'warning',
        })
      );
      persistGame();
    },
    [reduxStore, dispatch, game.time, recallEmployeeToHqDesk, persistGame]
  );

  return {
    officeUnitView,
    setOfficeUnitView,
    branches,
    maxBranchesAllowed,
    branchesDailyFixedCost,
    salesDemandBonusPct,
    managedBranchMap,
    eligibleManagers,
    handleOpenBranch,
    handleSetBranchFocus,
    handleAssignBranchManager,
    handleCloseBranch,
  };
};
