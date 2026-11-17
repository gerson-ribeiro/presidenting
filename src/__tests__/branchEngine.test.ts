import { describe, expect, it } from 'vitest';
import {
  calculateBranchClosurePenalty,
  calculateBranchDailyPerformance,
  calculateBranchesSalesDemandMultiplier,
  canAssignBranchManager,
  canOpenBranch,
  getMaxBranchesForLevel,
  getRegionById,
} from '@/GameEngine/Branches/branchEngine';
import { BRANCH_REGIONS_CATALOG } from '@/Shared/Constants/branchCatalog';
import type { BranchOffice, Employee, MacroeconomicShock } from '@/Shared/Types';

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

const createEmployee = (overrides: Partial<Employee> = {}): Employee => ({
  id: 'emp-1',
  name: 'Marcos Líder',
  avatarSeed: 1,
  role: 'gerente',
  department: 'Geral',
  salary: 6500,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: 'desk-1',
  morale: 85,
  energy: 85,
  productivity: 80,
  skills: {
    competence: 80,
    loyalty: 80,
    drama: 15,
    initiative: 75,
  },
  status: 'working',
  currentThought: 'Focado.',
  hiredAtDay: 1,
  relationshipIds: {},
  ...overrides,
});

describe('Feature 003: branchEngine (Motor Puro de Filiais)', () => {
  it('calcula limite de filiais por nível da empresa respeitando teto do catálogo', () => {
    expect(getMaxBranchesForLevel(1)).toBe(0);
    expect(getMaxBranchesForLevel(2)).toBe(1);
    expect(getMaxBranchesForLevel(3)).toBe(2);
    expect(getMaxBranchesForLevel(4)).toBe(3);
    expect(getMaxBranchesForLevel(10)).toBe(BRANCH_REGIONS_CATALOG.length);
  });

  it('valida abertura de filial bloqueando nível, limite, duplicidade e saldo', () => {
    expect(
      canOpenBranch({
        companyLevel: 1,
        cash: 50000,
        existingBranches: [],
        regionId: 'campinas_sp',
      }).allowed
    ).toBe(false);

    expect(
      canOpenBranch({
        companyLevel: 2,
        cash: 50000,
        existingBranches: [],
        regionId: 'curitiba_pr', // exige nível 3
      }).allowed
    ).toBe(false);

    expect(
      canOpenBranch({
        companyLevel: 2,
        cash: 50000,
        existingBranches: [createBranch()],
        regionId: 'belo_horizonte_mg',
      }).allowed
    ).toBe(false);

    expect(
      canOpenBranch({
        companyLevel: 3,
        cash: 50000,
        existingBranches: [createBranch({ regionId: 'campinas_sp' })],
        regionId: 'campinas_sp',
      }).allowed
    ).toBe(false);

    expect(
      canOpenBranch({
        companyLevel: 2,
        cash: 0,
        existingBranches: [],
        regionId: 'campinas_sp',
      }).allowed
    ).toBe(false);

    expect(
      canOpenBranch({
        companyLevel: 2,
        cash: 8500,
        existingBranches: [],
        regionId: 'campinas_sp',
      }).allowed
    ).toBe(true);
  });

  it('valida elegibilidade gerencial por cargo e bloqueio de consultoria ativa', () => {
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'estagiario' }) }).allowed).toBe(false);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'auxiliar' }) }).allowed).toBe(false);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'assistente' }) }).allowed).toBe(false);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'analista' }) }).allowed).toBe(false);

    expect(canAssignBranchManager({ employee: createEmployee({ role: 'coordenador' }) }).allowed).toBe(true);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'supervisor' }) }).allowed).toBe(true);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'gerente' }) }).allowed).toBe(true);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'diretor' }) }).allowed).toBe(true);
    expect(canAssignBranchManager({ employee: createEmployee({ role: 'vice_presidente' }) }).allowed).toBe(true);

    expect(
      canAssignBranchManager({
        employee: createEmployee({ id: 'emp-consult', role: 'gerente' }),
        activeConsultingEmployeeIds: ['emp-consult'],
      }).allowed
    ).toBe(false);
  });

  it('processa desempenho diário com gerente vs sem gerente e dispara incidente determinístico em caos >= 60', () => {
    const region = getRegionById('campinas_sp')!;
    const manager = createEmployee({ role: 'gerente', skills: { competence: 85, loyalty: 80, drama: 10, initiative: 75 } });

    const withManager = calculateBranchDailyPerformance({
      branch: createBranch({ chaosLevel: 25, managerEmployeeId: manager.id }),
      region,
      manager,
      rng: () => 0,
    });
    expect(withManager.efficiencyPct).toBeGreaterThanOrEqual(90);
    expect(withManager.nextChaosLevel).toBeLessThan(25);
    expect(withManager.incidentCost).toBe(0);

    const withoutManager = calculateBranchDailyPerformance({
      branch: createBranch({ chaosLevel: 50, managerEmployeeId: null }),
      region,
      manager: null,
      rng: () => 0,
    });
    expect(withoutManager.efficiencyPct).toBeLessThanOrEqual(45);
    expect(withoutManager.nextChaosLevel).toBeGreaterThanOrEqual(60);
    expect(withoutManager.incidentCost).toBeGreaterThanOrEqual(180);
    expect(withoutManager.incidentSummary).toBeTruthy();
  });

  it('diferencia focos operacionais e aplica choque macroeconômico e skill comercial', () => {
    const region = getRegionById('campinas_sp')!;
    const manager = createEmployee();
    const shock: MacroeconomicShock = {
      id: 'shock-1',
      title: 'Recessão',
      headline: 'Consumo cai no varejo',
      description: 'Queda de demanda',
      humorousQuote: 'Até o cafezinho entrou em contenção.',
      sector: 'Varejo',
      severity: 'caotica',
      icon: '📉',
      durationDays: 2,
      daysRemaining: 2,
      effects: { salesDemandMultiplier: 0.7 },
    };

    const prod = calculateBranchDailyPerformance({
      branch: createBranch({ focus: 'producao', managerEmployeeId: manager.id }),
      region,
      manager,
    });
    expect(prod.extraProductionUnits).toBeGreaterThan(0);
    expect(prod.pdResearchBoost).toBe(0);

    const pd = calculateBranchDailyPerformance({
      branch: createBranch({ focus: 'pd_suporte', managerEmployeeId: manager.id }),
      region,
      manager,
    });
    expect(pd.pdResearchBoost).toBe(1);
    expect(pd.extraProductionUnits).toBe(0);

    const salesNormal = calculateBranchDailyPerformance({
      branch: createBranch({ focus: 'vendas', managerEmployeeId: manager.id }),
      region,
      manager,
    });
    const salesWithSkill = calculateBranchDailyPerformance({
      branch: createBranch({ focus: 'vendas', managerEmployeeId: manager.id }),
      region,
      manager,
      unlockedPresidentSkills: ['skill_oratoria_vendas'],
    });
    const salesWithShock = calculateBranchDailyPerformance({
      branch: createBranch({ focus: 'vendas', managerEmployeeId: manager.id }),
      region,
      manager,
      activeMacroShock: shock,
    });

    expect(salesWithSkill.revenue).toBeGreaterThan(salesNormal.revenue);
    expect(salesWithShock.revenue).toBeLessThan(salesNormal.revenue);
  });

  it('calcula multa de distrato e aplica cap de +24% no bônus de demanda de vendas', () => {
    expect(calculateBranchClosurePenalty(createBranch({ dailyFixedCost: 420 }))).toBe(2100);

    const fourSalesBranches = [
      createBranch({ id: 'b1', focus: 'vendas', status: 'active' }),
      createBranch({ id: 'b2', focus: 'vendas', status: 'active' }),
      createBranch({ id: 'b3', focus: 'vendas', status: 'active' }),
      createBranch({ id: 'b4', focus: 'vendas', status: 'active' }),
    ];
    expect(calculateBranchesSalesDemandMultiplier(fourSalesBranches)).toBe(1.24);
  });
});
