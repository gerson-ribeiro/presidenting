import {
  BRANCH_CLOSURE_PENALTY_DAYS,
  BRANCH_FOCUS_METADATA,
  BRANCH_MANAGER_ELIGIBLE_ROLES,
  BRANCH_MIN_COMPANY_LEVEL,
  BRANCH_REGIONS_CATALOG,
  BRANCH_SALES_BONUS_MAX_PCT,
  BRANCH_SALES_BONUS_PER_UNIT_PCT,
} from '@/Shared/Constants/branchCatalog';
import type {
  BranchActionValidation,
  BranchOffice,
  BranchRegionOption,
  BranchStatus,
  Employee,
  MacroeconomicShock,
} from '@/Shared/Types';

const REGIONAL_CHAOS_INCIDENTS = [
  'Café derramado no nobreak da recepção e pane elétrica regional.',
  'Multa de condomínio por churrasco improvisado na varanda corporativa.',
  'Entrega de brindes desviada para o bloco errado da cidade.',
  'Motim silencioso na copa por falta de açúcar e wi-fi instável.',
];

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export const getMaxBranchesForLevel = (companyLevel: number): number => {
  if (companyLevel < BRANCH_MIN_COMPANY_LEVEL) return 0;
  return Math.min(BRANCH_REGIONS_CATALOG.length, companyLevel - 1);
};

export const getRegionById = (regionId: string): BranchRegionOption | undefined =>
  BRANCH_REGIONS_CATALOG.find((region) => region.id === regionId);

export const canOpenBranch = (params: {
  companyLevel: number;
  cash: number;
  existingBranches: BranchOffice[];
  regionId: string;
}): BranchActionValidation => {
  const { companyLevel, cash, existingBranches, regionId } = params;
  const region = getRegionById(regionId);

  if (!region) {
    return { allowed: false, reason: 'Região selecionada não encontrada no catálogo.' };
  }

  if (companyLevel < BRANCH_MIN_COMPANY_LEVEL) {
    return {
      allowed: false,
      reason: `Abertura de filiais desbloqueia a partir do Nível ${BRANCH_MIN_COMPANY_LEVEL} da empresa.`,
    };
  }

  if (companyLevel < region.requiredCompanyLevel) {
    return {
      allowed: false,
      reason: `${region.city} (${region.state}) exige empresa no Nível ${region.requiredCompanyLevel}+.`,
    };
  }

  const maxAllowed = getMaxBranchesForLevel(companyLevel);
  if (existingBranches.length >= maxAllowed) {
    return {
      allowed: false,
      reason: `Limite de ${maxAllowed} filial(is) para o Nível ${companyLevel} já atingido.`,
    };
  }

  if (existingBranches.some((b) => b.regionId === regionId)) {
    return {
      allowed: false,
      reason: `A empresa já possui uma filial ativa em ${region.city} (${region.state}).`,
    };
  }

  if (cash <= 0 || cash < region.openingCost) {
    return {
      allowed: false,
      reason: `Saldo insuficiente. Necessário B$ ${region.openingCost.toLocaleString('pt-BR')} positivos em caixa.`,
    };
  }

  return { allowed: true };
};

export const canAssignBranchManager = (params: {
  employee: Employee;
  activeConsultingEmployeeIds?: string[];
}): BranchActionValidation => {
  const { employee, activeConsultingEmployeeIds = [] } = params;

  if (!BRANCH_MANAGER_ELIGIBLE_ROLES.includes(employee.role)) {
    return {
      allowed: false,
      reason: 'Apenas líderes (Coordenador a Vice-Presidente) podem gerenciar uma filial.',
    };
  }

  if (activeConsultingEmployeeIds.includes(employee.id)) {
    return {
      allowed: false,
      reason: 'Colaborador alocado em consultoria externa B2B ativa não pode gerenciar filial.',
    };
  }

  return { allowed: true };
};

export interface BranchDailyPerformanceResult {
  branchId: string;
  revenue: number;
  fixedCost: number;
  incidentCost: number;
  netProfit: number;
  efficiencyPct: number;
  nextHealth: number;
  nextMorale: number;
  nextChaosLevel: number;
  nextStatus: BranchStatus;
  incidentSummary?: string;
  extraProductionUnits: number;
  pdResearchBoost: number;
}

export const calculateBranchDailyPerformance = (params: {
  branch: BranchOffice;
  region: BranchRegionOption;
  manager: Employee | null;
  activeMacroShock?: MacroeconomicShock | null;
  unlockedPresidentSkills?: string[];
  rng?: () => number;
}): BranchDailyPerformanceResult => {
  const {
    branch,
    region,
    manager,
    activeMacroShock,
    unlockedPresidentSkills = [],
    rng = Math.random,
  } = params;

  const hasActiveManager = Boolean(manager && manager.status !== 'absent');

  let baseEfficiency = 0.45;
  if (!hasActiveManager) {
    baseEfficiency = Math.max(0.25, 0.45 - (branch.chaosLevel >= 60 ? 0.15 : 0));
  } else if (manager) {
    const roleBonus =
      manager.role === 'gerente'
        ? 0.08
        : manager.role === 'diretor' || manager.role === 'vice_presidente'
        ? 0.14
        : 0;
    baseEfficiency = 0.72 + (manager.skills.competence / 100) * 0.45 + roleBonus;
  }

  const stateFactor =
    (0.65 + (branch.health / 100) * 0.35) * (0.7 + (branch.morale / 100) * 0.3);

  let macroMultiplier = 1;
  if (activeMacroShock && activeMacroShock.daysRemaining > 0) {
    if (branch.focus === 'producao') {
      macroMultiplier = activeMacroShock.effects?.productionMultiplier ?? 1;
    } else if (branch.focus === 'vendas') {
      macroMultiplier = activeMacroShock.effects?.salesDemandMultiplier ?? 1;
    }
  }

  const finalEfficiency = clamp(baseEfficiency * stateFactor * macroMultiplier, 0.2, 1.5);
  const focusMultiplier = BRANCH_FOCUS_METADATA[branch.focus].revenueMultiplier;
  const regionAffinity = region.focusMultipliers[branch.focus] ?? 1;
  const skillBonus =
    branch.focus === 'vendas' && unlockedPresidentSkills.includes('skill_oratoria_vendas')
      ? 1.15
      : 1;

  const revenue = Math.round(
    region.baseDailyRevenue * focusMultiplier * regionAffinity * finalEfficiency * skillBonus
  );

  let chaosDelta: number;
  let healthDelta: number;
  let moraleDelta: number;

  if (hasActiveManager && manager) {
    chaosDelta = -Math.round(12 + (manager.skills.competence / 100) * 10);
    healthDelta = 4;
    moraleDelta = 4;
  } else {
    chaosDelta = Math.round(20 * region.chaosGainModifier);
    healthDelta = -6;
    moraleDelta = -Math.round(8 * region.moraleDecayModifier);
  }

  let nextChaosLevel = clamp(branch.chaosLevel + chaosDelta, 0, 100);
  let nextHealth = clamp(branch.health + healthDelta, 0, 100);
  let nextMorale = clamp(branch.morale + moraleDelta, 0, 100);

  let incidentCost = 0;
  let incidentSummary: string | undefined;

  if (!hasActiveManager && nextChaosLevel >= 60 && rng() < 0.65) {
    incidentCost = Math.round(180 + rng() * 300);
    nextHealth = clamp(nextHealth - 5, 0, 100);
    nextMorale = clamp(nextMorale - 5, 0, 100);
    const idx = Math.floor(rng() * REGIONAL_CHAOS_INCIDENTS.length) % REGIONAL_CHAOS_INCIDENTS.length;
    incidentSummary = REGIONAL_CHAOS_INCIDENTS[idx];
  }

  const nextStatus: BranchStatus = nextHealth < 30 || nextChaosLevel >= 75 ? 'crisis' : 'active';
  const fixedCost = branch.dailyFixedCost;
  const netProfit = revenue - fixedCost - incidentCost;

  const extraProductionUnits =
    branch.focus === 'producao' ? Math.max(1, Math.round(finalEfficiency * 6)) : 0;
  const pdResearchBoost =
    branch.focus === 'pd_suporte' && finalEfficiency >= 0.85 ? 1 : 0;

  return {
    branchId: branch.id,
    revenue,
    fixedCost,
    incidentCost,
    netProfit,
    efficiencyPct: Math.round(finalEfficiency * 100),
    nextHealth,
    nextMorale,
    nextChaosLevel,
    nextStatus,
    incidentSummary,
    extraProductionUnits,
    pdResearchBoost,
  };
};

export const calculateBranchClosurePenalty = (branch: BranchOffice): number =>
  branch.dailyFixedCost * BRANCH_CLOSURE_PENALTY_DAYS;

export const calculateBranchesSalesDemandMultiplier = (branches: BranchOffice[]): number => {
  const healthySalesBranches = branches.filter(
    (b) => b.focus === 'vendas' && b.status === 'active'
  ).length;
  const bonusPct = Math.min(
    BRANCH_SALES_BONUS_MAX_PCT,
    healthySalesBranches * BRANCH_SALES_BONUS_PER_UNIT_PCT
  );
  return 1 + bonusPct / 100;
};
