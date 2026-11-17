import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import companyReducer, {
  assignBranchManager,
  closeBranch,
  loadCompanyState,
  openBranch,
  setBranchFocus,
  settleBranchesDay,
  setupNewCompany,
  type CompanyState,
} from '@/Core/Redux/slices/companySlice';
import employeeReducer, {
  fireEmployee,
  setEmployeeWorkstation,
  setInitialEmployees,
  triggerIndirectTerminationLawsuit,
} from '@/Core/Redux/slices/employeeSlice';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import {
  selectBranchesDailyFixedCost,
  selectBranchSalesDemandBonusPct,
  selectEmployeeManagedBranchMap,
  selectMaxBranchesAllowed,
} from '@/Core/Redux/selectors/branchSelectors';
import { GameStorage } from '@/GameEngine/GameStorage';
import type { BranchOffice, Employee } from '@/Shared/Types';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
      market: marketReducer,
    },
  });

const createBranch = (overrides: Partial<BranchOffice> = {}): BranchOffice => ({
  id: 'branch-campinas_sp',
  regionId: 'campinas_sp',
  name: 'Filial Campinas',
  city: 'Campinas',
  state: 'SP',
  focus: 'vendas',
  managerEmployeeId: null,
  health: 100,
  morale: 80,
  chaosLevel: 10,
  dailyFixedCost: 420,
  lastDayRevenue: 0,
  lastDayExpense: 0,
  lastDayProfit: 0,
  lastDayEfficiency: 100,
  daysOpen: 0,
  openedAtDay: 1,
  lastSettledDay: 0,
  status: 'active',
  ...overrides,
});

const createLeader = (id: string, name: string): Employee => ({
  id,
  name,
  avatarSeed: 1,
  role: 'gerente',
  department: 'Geral',
  salary: 6500,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: 'desk-1',
  morale: 80,
  energy: 80,
  productivity: 80,
  skills: { competence: 80, loyalty: 80, drama: 10, initiative: 75 },
  status: 'working',
  currentThought: 'Pronto.',
  hiredAtDay: 1,
  relationshipIds: {},
});

describe('Feature 003: Redux Slices, Selectors & GameStorage Retrocompatibilidade', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('gerencia openBranch, setBranchFocus, assignBranchManager (sem duplicar gerente) e closeBranch', () => {
    const store = createTestStore();
    store.dispatch(openBranch(createBranch({ id: 'b-camp', regionId: 'campinas_sp' })));
    store.dispatch(openBranch(createBranch({ id: 'b-bh', regionId: 'belo_horizonte_mg', city: 'Belo Horizonte', state: 'MG', dailyFixedCost: 390 })));

    expect(store.getState().company.branches).toHaveLength(2);

    store.dispatch(setBranchFocus({ branchId: 'b-camp', focus: 'producao' }));
    expect(store.getState().company.branches[0].focus).toBe('producao');

    store.dispatch(assignBranchManager({ branchId: 'b-camp', employeeId: 'emp-1' }));
    expect(store.getState().company.branches[0].managerEmployeeId).toBe('emp-1');

    // Transferir emp-1 para b-bh limpa b-camp automaticamente
    store.dispatch(assignBranchManager({ branchId: 'b-bh', employeeId: 'emp-1' }));
    expect(store.getState().company.branches[0].managerEmployeeId).toBeNull();
    expect(store.getState().company.branches[1].managerEmployeeId).toBe('emp-1');

    store.dispatch(closeBranch({ branchId: 'b-camp' }));
    expect(store.getState().company.branches).toHaveLength(1);
  });

  it('garante idempotência em settleBranchesDay no mesmo dia', () => {
    const store = createTestStore();
    store.dispatch(openBranch(createBranch({ id: 'b-1' })));

    const result = {
      branchId: 'b-1',
      revenue: 1500,
      fixedCost: 420,
      incidentCost: 0,
      netProfit: 1080,
      efficiencyPct: 110,
      nextHealth: 100,
      nextMorale: 84,
      nextChaosLevel: 2,
      nextStatus: 'active' as const,
      extraProductionUnits: 0,
      pdResearchBoost: 0,
    };

    store.dispatch(settleBranchesDay({ day: 3, results: [result] }));
    store.dispatch(settleBranchesDay({ day: 3, results: [result] }));

    const branch = store.getState().company.branches[0];
    expect(branch.daysOpen).toBe(1);
    expect(branch.lastSettledDay).toBe(3);
  });

  it('limpa managerEmployeeId via extraReducers ao demitir gerente (fireEmployee e rescisão indireta)', () => {
    const store = createTestStore();
    store.dispatch(
      setInitialEmployees([
        createLeader('emp-1', 'João'),
        createLeader('emp-2', 'Maria'),
      ])
    );
    store.dispatch(openBranch(createBranch({ id: 'b-1', regionId: 'campinas_sp', managerEmployeeId: 'emp-1' })));
    store.dispatch(openBranch(createBranch({ id: 'b-2', regionId: 'belo_horizonte_mg', managerEmployeeId: 'emp-2' })));

    store.dispatch(
      fireEmployee({
        employeeId: 'emp-1',
        dismissalType: 'sem_justa_causa',
        reason: 'Corte',
      })
    );
    expect(store.getState().company.branches[0].managerEmployeeId).toBeNull();

    store.dispatch(
      triggerIndirectTerminationLawsuit({
        employeeId: 'emp-2',
        day: 5,
        reason: 'Transferência punitiva',
      })
    );
    expect(store.getState().company.branches[1].managerEmployeeId).toBeNull();
  });

  it('reseta branches em setupNewCompany e normaliza save legado sem branches', () => {
    const store = createTestStore();
    store.dispatch(openBranch(createBranch()));
    expect(store.getState().company.branches).toHaveLength(1);

    const currentCompany = store.getState().company;
    store.dispatch(
      setupNewCompany({
        name: 'Nova Empresa',
        president: currentCompany.president,
        officeBuilding: currentCompany.officeBuilding!,
        salesChannel: 'online',
        workstations: currentCompany.workstations,
        products: currentCompany.products,
      })
    );
    expect(store.getState().company.branches).toEqual([]);

    const legacyPayload = { ...currentCompany } as unknown as Record<string, unknown>;
    delete legacyPayload.branches;

    const loaded = companyReducer(undefined, loadCompanyState(legacyPayload as unknown as CompanyState));
    expect(loaded.branches).toEqual([]);

    localStorage.setItem(
      'presidenting_savegame_v1',
      JSON.stringify({
        version: 1,
        savedAt: '2026-09-25T10:00:00Z',
        game: {},
        company: legacyPayload,
        finance: {},
        employees: { employees: [], candidates: [], lawsuits: [] },
      })
    );
    const save = GameStorage.load();
    expect((save?.company as { branches?: unknown[] }).branches).toEqual([]);
  });

  it('atualiza workstationId com setEmployeeWorkstation e calcula selectors corretamente', () => {
    const store = createTestStore();
    store.dispatch(setInitialEmployees([createLeader('emp-1', 'João')]));
    store.dispatch(setEmployeeWorkstation({ employeeId: 'emp-1', workstationId: null }));
    expect(store.getState().employee.employees[0].workstationId).toBeNull();

    store.dispatch(openBranch(createBranch({ id: 'b-1', focus: 'vendas', dailyFixedCost: 420, managerEmployeeId: 'emp-1' })));
    const state = store.getState();
    expect(selectMaxBranchesAllowed(state)).toBe(0);
    expect(selectBranchesDailyFixedCost(state)).toBe(420);
    expect(selectBranchSalesDemandBonusPct(state)).toBe(8);
    expect(selectEmployeeManagedBranchMap(state)['emp-1'].id).toBe('b-1');
  });

  it('previne loop infinito em addXP quando xpToNextLevel <= 0 e sanitiza __proto__ no GameStorage', () => {
    const store = createTestStore();
    const baseCompany = store.getState().company;
    const loaded = companyReducer(
      undefined,
      loadCompanyState({ ...baseCompany, xp: 10, xpToNextLevel: 0 })
    );
    expect(loaded.xpToNextLevel).toBeGreaterThanOrEqual(1);

    localStorage.setItem(
      'presidenting_savegame_v1',
      '{"version":1,"savedAt":"2026-09-25T10:00:00Z","game":{},"company":{"products":[],"__proto__":{"polluted":true}},"finance":{},"employees":{"employees":[],"candidates":[],"lawsuits":[]}}'
    );
    const save = GameStorage.load();
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(save?.company ?? {}, '__proto__')).toBe(false);
  });
});
