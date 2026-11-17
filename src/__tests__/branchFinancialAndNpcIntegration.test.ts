import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer, { openBranch, startPatentResearch } from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer, { setInitialEmployees } from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import {
  buildBranchDayRecords,
  buildEmployeeDayRecords,
  processEndOfDayBranches,
} from '@/GameEngine/Economy/financialEngine';
import { processHourlyNPCs } from '@/GameEngine/NPC/npcEngine';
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

const createLeader = (overrides: Partial<Employee> = {}): Employee => ({
  id: 'emp-mgr',
  name: 'Carlos Gerente',
  avatarSeed: 1,
  role: 'gerente',
  department: 'Vendas',
  salary: 6500,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: null,
  morale: 80,
  energy: 80,
  productivity: 80,
  skills: { competence: 85, loyalty: 80, drama: 10, initiative: 75 },
  status: 'working',
  currentThought: 'Trabalhando.',
  hiredAtDay: 1,
  relationshipIds: {},
  ...overrides,
});

describe('Feature 003: Integração Financeira & NPC de Filiais', () => {
  it('credita receita, debita aluguel fixo e garante idempotência diária em processEndOfDayBranches', () => {
    const store = createTestStore();
    store.dispatch(setInitialEmployees([createLeader()]));
    store.dispatch(openBranch(createBranch({ managerEmployeeId: 'emp-mgr' })));

    const initialCash = store.getState().finance.cash;
    processEndOfDayBranches(store.dispatch, store.getState(), () => 0.99);

    const afterFirst = store.getState();
    const branchAfter = afterFirst.company.branches[0];
    expect(branchAfter.daysOpen).toBe(1);
    expect(branchAfter.lastSettledDay).toBe(1);
    expect(afterFirst.finance.cash).toBe(initialCash + branchAfter.lastDayRevenue - 420);
    expect(afterFirst.finance.history.some((h) => h.description.includes('[Filial Campinas] Receita Operacional'))).toBe(true);
    expect(afterFirst.finance.history.some((h) => h.description.includes('[Filial Campinas] Aluguel & Custo Fixo Diário'))).toBe(true);

    const historyCount = afterFirst.finance.history.length;
    const cashAfterFirst = afterFirst.finance.cash;

    // Segunda chamada no mesmo dia deve ser no-op
    processEndOfDayBranches(store.dispatch, store.getState(), () => 0.99);
    expect(store.getState().finance.history.length).toBe(historyCount);
    expect(store.getState().finance.cash).toBe(cashAfterFirst);
    expect(store.getState().company.branches[0].daysOpen).toBe(1);

    const records = buildBranchDayRecords(store.getState());
    expect(records).toHaveLength(1);
    expect(records[0].managerName).toBe('Carlos Gerente');
  });

  it('produz estoque no foco producao e avança P&D no foco pd_suporte', () => {
    const store = createTestStore();
    const mgr1 = createLeader({ id: 'mgr-1', name: 'Ana Prod' });
    const mgr2 = createLeader({ id: 'mgr-2', name: 'Beto P&D' });
    store.dispatch(setInitialEmployees([mgr1, mgr2]));

    const firstProduct = store.getState().company.products[0];
    const initialStock = firstProduct.stock;
    const initialRaw = store.getState().company.rawMaterials;
    const firstPatent = store.getState().company.patents[0];
    store.dispatch(startPatentResearch({ patentId: firstPatent.id }));

    store.dispatch(openBranch(createBranch({ id: 'b-prod', regionId: 'curitiba_pr', city: 'Curitiba', state: 'PR', focus: 'producao', managerEmployeeId: 'mgr-1' })));
    store.dispatch(openBranch(createBranch({ id: 'b-pd', regionId: 'campinas_sp', focus: 'pd_suporte', managerEmployeeId: 'mgr-2' })));

    processEndOfDayBranches(store.dispatch, store.getState(), () => 0.99);

    const nextCompany = store.getState().company;
    expect(nextCompany.products[0].stock).toBeGreaterThan(initialStock);
    expect(nextCompany.rawMaterials).toBeLessThan(initialRaw);
    expect(nextCompany.patents[0].researchDaysProgress).toBe(1);
  });

  it('debita incidente de caos sem gerente e protege gerente em buildEmployeeDayRecords e npcEngine', () => {
    const store = createTestStore();
    const mgr = createLeader({ id: 'emp-mgr', morale: 80, workstationId: null });
    store.dispatch(setInitialEmployees([mgr]));
    store.dispatch(openBranch(createBranch({ id: 'b-managed', regionId: 'campinas_sp', managerEmployeeId: 'emp-mgr' })));
    store.dispatch(openBranch(createBranch({ id: 'b-chaos', regionId: 'rio_de_janeiro_rj', name: 'Filial Rio de Janeiro', city: 'Rio de Janeiro', state: 'RJ', chaosLevel: 55, managerEmployeeId: null })));

    // NPC engine não deve penalizar moral do gerente por falta de mesa na Sede
    processHourlyNPCs(store.dispatch, store.getState());
    expect(store.getState().employee.employees[0].morale).toBe(80);
    expect(store.getState().employee.employees[0].status).toBe('working');

    // EmployeeDayRecords não rotula gerente de filial como ocioso
    const empRecords = buildEmployeeDayRecords(store.getState());
    expect(empRecords[0].activitySummary).toContain('Gerenciando a unidade Filial Campinas');
    expect(empRecords[0].activitySummary).not.toContain('Ocioso');

    // Caos na filial sem gerente dispara incidente determinístico com rng = () => 0
    processEndOfDayBranches(store.dispatch, store.getState(), () => 0);
    const chaosBranch = store.getState().company.branches.find((b) => b.id === 'b-chaos')!;
    expect(chaosBranch.lastDayExpense).toBeGreaterThan(chaosBranch.dailyFixedCost);
    expect(store.getState().game.notifications.some((n) => n.title.includes('Caos na Filial Rio de Janeiro'))).toBe(true);
  });
});
