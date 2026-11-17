import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  Workstation,
  Product,
  DepartmentType,
  DepartmentDelegation,
  DelegationDirective,
  OfficeBuildingOption,
  OfficeComfortUpgradeId,
  SalesChannel,
  PresidentCustomization,
  OfficePhysicalUnit,
  CleaningServiceType,
  ITSupportServiceType,
  Quest,
  PresidentSkillId,
  PersonalAssetId,
  MarketingCampaignOption,
  ActiveMarketingCampaign,
  PatentTech,
  SatisfactionSurveyReport,
  BranchOffice,
  BranchOperationalFocus,
} from '@/Shared/Types';
import type { BranchDailyPerformanceResult } from '@/GameEngine/Branches/branchEngine';
import { fireEmployee, triggerIndirectTerminationLawsuit } from './employeeSlice';
import {
  INITIAL_MILESTONE_QUESTS,
  generateDailyQuestsForRealDate,
  getTodayRealDateString,
} from '@/Shared/Constants/questsCatalog';
import { PATENTS_CATALOG } from '@/Shared/Constants/patentsCatalog';
import { PRESIDENT_SKILLS_CATALOG } from '@/Shared/Constants/presidentSkillsCatalog';

export interface CompanyState {
  name: string;
  president: PresidentCustomization;
  level: number;
  xp: number;
  xpToNextLevel: number;
  reputation: number;
  officeBuilding: OfficeBuildingOption | null;
  currentOfficeMaxDesks: number;
  comfortUpgrades: OfficeComfortUpgradeId[];
  salesChannel: SalesChannel;
  workstations: Workstation[];
  products: Product[];
  departments: Record<DepartmentType, boolean>;
  delegations: Record<DepartmentType, DepartmentDelegation>;
  condoFee: number;
  cleanlinessLevel: number;
  cleaningServiceType: CleaningServiceType;
  condoViolationsCount: number;
  physicalUnits: OfficePhysicalUnit[];
  rawMaterials: number;
  selectedSupplierId: string;
  itSupportService: ITSupportServiceType;
  itSupportOptionId: string;
  presidentSkillPoints: number;
  unlockedPresidentSkills: PresidentSkillId[];
  quests: Quest[];
  lastDailyQuestRealDate: string;
  activeMarketingCampaign: ActiveMarketingCampaign | null;
  marketingDelegatedLeaderId: string | null;
  patents: PatentTech[];
  activeResearchId: string | null;
  totalRoyaltiesEarned: number;
  lastSatisfactionSurvey: SatisfactionSurveyReport | null;
  branches: BranchOffice[];
}

const defaultOffice: OfficeBuildingOption = {
  id: 'office-centro',
  name: 'Sala Comercial no Centro',
  description: 'Conjunto executivo com portaria, ótima infraestrutura e fácil acesso para transporte público.',
  monthlyRent: 2500,
  condoFee: 650,
  baseDesks: 6,
  maxDesks: 10,
  isExpandable: true,
  expansionPlan: {
    cost: 5000,
    addedDesks: 2,
    rentIncrease: 500,
    description: 'Integração de sala vizinha conjugada (+R$ 500/mês aluguel)',
  },
  initialDeposit: 2500,
  prestigeLevel: 2,
  perks: ['Equilíbrio entre aluguel e visibilidade', 'Fácil acesso para colaboradores', 'Expansível até 10 mesas'],
};

const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Canecas Corporativas',
    category: 'Brindes',
    difficulty: 'facil',
    productionCost: 12.0,
    salePrice: 18.0,
    demandRate: 30,
    stock: 50,
    soldTotal: 0,
  },
  {
    id: 'prod-2',
    name: 'Mochila Executiva Pixel',
    category: 'Acessórios',
    difficulty: 'medio',
    productionCost: 75.0,
    salePrice: 140.0,
    demandRate: 15,
    stock: 20,
    soldTotal: 0,
  },
  {
    id: 'prod-3',
    name: 'Cadeira Ergonômica Presidente',
    category: 'Mobiliário',
    difficulty: 'dificil',
    productionCost: 450.0,
    salePrice: 1100.0,
    demandRate: 4,
    stock: 5,
    soldTotal: 0,
  },
];

const initialWorkstations: Workstation[] = [
  {
    id: 'desk-1',
    roomName: 'Operações',
    name: 'Mesa Operacional 01',
    assignedEmployeeId: null,
    isBroken: false,
    qualityLevel: 1,
    computerType: 'desktop',
    computerModel: 'PC Econômico Escritório',
    os: 'Linux',
    cpu: 'Intel Celeron Dual-Core 2.4GHz',
    ramGb: 4,
    storage: 'SSD 120GB',
    computerCost: 450,
  },
  {
    id: 'desk-2',
    roomName: 'Operações',
    name: 'Mesa Operacional 02',
    assignedEmployeeId: null,
    isBroken: false,
    qualityLevel: 1,
    computerType: 'desktop',
    computerModel: 'PC Econômico Escritório',
    os: 'Linux',
    cpu: 'Intel Celeron Dual-Core 2.4GHz',
    ramGb: 4,
    storage: 'SSD 120GB',
    computerCost: 450,
  },
];

const initialDelegations: Record<DepartmentType, DepartmentDelegation> = {
  Geral: { department: 'Geral', assignedLeaderId: null, activeDirectives: [] },
  Producao: { department: 'Producao', assignedLeaderId: null, activeDirectives: [] },
  Vendas: { department: 'Vendas', assignedLeaderId: null, activeDirectives: [] },
  RH: { department: 'RH', assignedLeaderId: null, activeDirectives: [] },
  Financeiro: { department: 'Financeiro', assignedLeaderId: null, activeDirectives: [] },
  Juridico: { department: 'Juridico', assignedLeaderId: null, activeDirectives: [] },
  TI: { department: 'TI', assignedLeaderId: null, activeDirectives: [] },
};

const defaultPresident: PresidentCustomization = {
  name: 'Roberto Silva',
  skinToneIndex: 1,
  hairColorIndex: 0,
  hairStyle: 'executive',
  facialHair: 'none',
  suitColorIndex: 1,
  tieColorIndex: 0,
  glasses: 'none',
  mood: 'normal',
  personalCash: 500,
  proLaboreMonthly: 2500,
  personalAssets: [],
};

const initialPhysicalUnits: OfficePhysicalUnit[] = [
  {
    id: 'unit-main',
    name: 'Conjunto Principal 401',
    roomName: 'Operações',
    desksCapacity: defaultOffice.baseDesks,
    monthlyRent: defaultOffice.monthlyRent,
    condoFee: defaultOffice.condoFee,
    initialDeposit: defaultOffice.initialDeposit,
    isMainUnit: true,
  },
];

const initialState: CompanyState = {
  name: 'Presidenting Corp',
  president: defaultPresident,
  level: 1,
  xp: 0,
  xpToNextLevel: 1000,
  reputation: 50,
  officeBuilding: defaultOffice,
  currentOfficeMaxDesks: defaultOffice.baseDesks,
  comfortUpgrades: [],
  salesChannel: 'online',
  workstations: initialWorkstations,
  products: initialProducts,
  departments: {
    Geral: true,
    Producao: true,
    Vendas: true,
    RH: false,
    Financeiro: false,
    Juridico: false,
    TI: false,
  },
  delegations: initialDelegations,
  condoFee: defaultOffice.condoFee,
  cleanlinessLevel: 100,
  cleaningServiceType: 'none',
  condoViolationsCount: 0,
  physicalUnits: initialPhysicalUnits,
  rawMaterials: 60,
  selectedSupplierId: 'supplier-distribuidora',
  itSupportService: 'none',
  itSupportOptionId: 'it-bytefix',
  presidentSkillPoints: 1,
  unlockedPresidentSkills: [],
  quests: [...INITIAL_MILESTONE_QUESTS, ...generateDailyQuestsForRealDate(getTodayRealDateString())],
  lastDailyQuestRealDate: getTodayRealDateString(),
  activeMarketingCampaign: null,
  marketingDelegatedLeaderId: null,
  patents: [...PATENTS_CATALOG],
  activeResearchId: null,
  totalRoyaltiesEarned: 0,
  lastSatisfactionSurvey: null,
  branches: [],
};

const applyXpAndLevelUp = (state: CompanyState, rawXp: number): void => {
  if (!Number.isFinite(rawXp) || rawXp <= 0) return;
  const hasPenthouse = state.president.personalAssets?.includes('asset_cobertura_luxo');
  const bonusMultiplier = hasPenthouse ? 1.3 : 1.0;
  state.xp += Math.round(rawXp * bonusMultiplier);
  if (!Number.isFinite(state.xpToNextLevel) || state.xpToNextLevel < 1) {
    state.xpToNextLevel = 1000;
  }
  let guard = 0;
  while (state.xp >= state.xpToNextLevel && guard < 100) {
    state.xp -= state.xpToNextLevel;
    state.level += 1;
    state.xpToNextLevel = Math.max(1, Math.round(state.xpToNextLevel * 1.5));
    state.presidentSkillPoints += 1;
    guard += 1;
  }
};

export const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    setCompanyName: (state, action: PayloadAction<string>) => {
      state.name = action.payload;
    },
    setupNewCompany: (
      state,
      action: PayloadAction<{
        name: string;
        president: PresidentCustomization;
        officeBuilding: OfficeBuildingOption;
        salesChannel: SalesChannel;
        workstations: Workstation[];
        products: Product[];
      }>
    ) => {
      state.name = action.payload.name;
      state.president = {
        ...action.payload.president,
        personalCash: action.payload.president.personalCash ?? 500,
        proLaboreMonthly: action.payload.president.proLaboreMonthly ?? 2500,
        personalAssets: action.payload.president.personalAssets ?? [],
      };
      state.officeBuilding = action.payload.officeBuilding;
      state.currentOfficeMaxDesks = action.payload.officeBuilding.baseDesks;
      state.comfortUpgrades = [];
      state.salesChannel = action.payload.salesChannel;
      state.workstations = action.payload.workstations;
      state.products = action.payload.products;
      state.level = 1;
      state.xp = 0;
      state.xpToNextLevel = 1000;
      state.presidentSkillPoints = 1;
      state.unlockedPresidentSkills = [];
      state.quests = INITIAL_MILESTONE_QUESTS;
      state.lastDailyQuestRealDate = getTodayRealDateString();
      state.activeMarketingCampaign = null;
      state.marketingDelegatedLeaderId = null;
      state.reputation = action.payload.officeBuilding.prestigeLevel * 25;
      state.branches = [];
      state.condoFee = action.payload.officeBuilding.condoFee ?? 0;
      state.cleanlinessLevel = 100;
      state.cleaningServiceType = 'none';
      state.rawMaterials = 60;
      state.selectedSupplierId = 'supplier-distribuidora';
      state.itSupportService = 'none';
      state.itSupportOptionId = 'it-bytefix';
      state.departments.TI = false;
      state.delegations.TI = { department: 'TI', assignedLeaderId: null, activeDirectives: [] };
      state.physicalUnits = [
        {
          id: 'unit-main',
          name: `${action.payload.officeBuilding.name} - Conjunto Principal`,
          roomName: 'Operações',
          desksCapacity: action.payload.officeBuilding.baseDesks,
          monthlyRent: action.payload.officeBuilding.monthlyRent,
          condoFee: action.payload.officeBuilding.condoFee ?? 0,
          initialDeposit: action.payload.officeBuilding.initialDeposit,
          isMainUnit: true,
        },
      ];
    },
    updatePresidentMood: (state, action: PayloadAction<'normal' | 'happy' | 'stressed' | 'tired'>) => {
      state.president.mood = action.payload;
    },
    addXP: (state, action: PayloadAction<number>) => {
      applyXpAndLevelUp(state, action.payload);
    },
    buyWorkstation: (
      state,
      action: PayloadAction<{
        roomName: string;
        qualityLevel: number;
        computerType?: 'desktop' | 'notebook';
        computerModel?: string;
        os?: 'Linux' | 'Windows' | 'macOS';
        cpu?: string;
        ramGb?: number;
        storage?: string;
        computerCost?: number;
      }>
    ) => {
      const nextId = `desk-${state.workstations.length + 1}`;
      state.workstations.push({
        id: nextId,
        roomName: action.payload.roomName,
        name: `Estação #${state.workstations.length + 1}`,
        assignedEmployeeId: null,
        isBroken: false,
        qualityLevel: action.payload.qualityLevel,
        computerType: action.payload.computerType ?? 'desktop',
        computerModel: action.payload.computerModel ?? 'PC Econômico Escritório',
        os: action.payload.os ?? 'Linux',
        cpu: action.payload.cpu ?? 'Intel Celeron Dual-Core 2.4GHz',
        ramGb: action.payload.ramGb ?? 4,
        storage: action.payload.storage ?? 'SSD 120GB',
        computerCost: action.payload.computerCost ?? 450,
      });
    },
    upgradeWorkstationComputer: (
      state,
      action: PayloadAction<{
        workstationId: string;
        computerType?: 'desktop' | 'notebook';
        computerModel: string;
        os: 'Linux' | 'Windows' | 'macOS';
        cpu: string;
        ramGb: number;
        storage: string;
        computerCost: number;
      }>
    ) => {
      const desk = state.workstations.find((w) => w.id === action.payload.workstationId);
      if (desk) {
        desk.computerType = action.payload.computerType ?? 'desktop';
        desk.computerModel = action.payload.computerModel;
        desk.os = action.payload.os;
        desk.cpu = action.payload.cpu;
        desk.ramGb = action.payload.ramGb;
        desk.storage = action.payload.storage;
        desk.computerCost = action.payload.computerCost;
        desk.isBroken = false;
      }
    },
    repairWorkstation: (state, action: PayloadAction<string>) => {
      const desk = state.workstations.find((w) => w.id === action.payload);
      if (desk) {
        desk.isBroken = false;
      }
    },
    breakWorkstation: (state, action: PayloadAction<string>) => {
      const desk = state.workstations.find((w) => w.id === action.payload);
      if (desk) {
        desk.isBroken = true;
      }
    },
    breakRandomWorkstation: (state) => {
      const unbroken = state.workstations.filter((w) => !w.isBroken);
      if (unbroken.length > 0) {
        const randomIndex = Math.floor(Math.random() * unbroken.length);
        unbroken[randomIndex].isBroken = true;
      }
    },
    repairAllWorkstations: (state) => {
      state.workstations.forEach((w) => {
        w.isBroken = false;
      });
    },
    assignWorkstation: (state, action: PayloadAction<{ workstationId: string; employeeId: string | null }>) => {
      const desk = state.workstations.find((w) => w.id === action.payload.workstationId);
      if (desk) {
        desk.assignedEmployeeId = action.payload.employeeId;
      }
    },
    produceStock: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const prod = state.products.find((p) => p.id === action.payload.productId);
      if (prod) {
        prod.stock += action.payload.quantity;
      }
    },
    recordSale: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const prod = state.products.find((p) => p.id === action.payload.productId);
      if (prod) {
        const sold = Math.min(prod.stock, action.payload.quantity);
        prod.stock -= sold;
        prod.soldTotal += sold;
      }
    },
    unlockDepartment: (state, action: PayloadAction<DepartmentType>) => {
      state.departments[action.payload] = true;
    },
    assignDepartmentLeader: (state, action: PayloadAction<{ department: DepartmentType; leaderId: string | null }>) => {
      const { department, leaderId } = action.payload;
      if (state.delegations[department]) {
        state.delegations[department].assignedLeaderId = leaderId;
      }
    },
    toggleDelegationDirective: (state, action: PayloadAction<{ department: DepartmentType; directive: DelegationDirective }>) => {
      const { department, directive } = action.payload;
      const deptDelegation = state.delegations[department];
      if (deptDelegation) {
        const idx = deptDelegation.activeDirectives.indexOf(directive);
        if (idx >= 0) {
          deptDelegation.activeDirectives.splice(idx, 1);
        } else {
          deptDelegation.activeDirectives.push(directive);
        }
      }
    },
    setDepartmentDirectives: (state, action: PayloadAction<{ department: DepartmentType; directives: DelegationDirective[] }>) => {
      const { department, directives } = action.payload;
      if (state.delegations[department]) {
        state.delegations[department].activeDirectives = directives;
      }
    },
    expandOfficeCapacity: (state, action: PayloadAction<{ addedDesks: number }>) => {
      const maxDesks = state.officeBuilding?.maxDesks ?? state.currentOfficeMaxDesks;
      state.currentOfficeMaxDesks = Math.min(maxDesks, state.currentOfficeMaxDesks + action.payload.addedDesks);
    },
    rentAdditionalUnit: (
      state,
      action: PayloadAction<{
        unitName: string;
        roomName: string;
        addedDesks: number;
        monthlyRent: number;
        condoFee: number;
        initialDeposit: number;
      }>
    ) => {
      state.currentOfficeMaxDesks += action.payload.addedDesks;
      state.condoFee += action.payload.condoFee;
      state.physicalUnits.push({
        id: `unit-${state.physicalUnits.length + 1}`,
        name: action.payload.unitName,
        roomName: action.payload.roomName,
        desksCapacity: action.payload.addedDesks,
        monthlyRent: action.payload.monthlyRent,
        condoFee: action.payload.condoFee,
        initialDeposit: action.payload.initialDeposit,
        isMainUnit: false,
      });
    },
    setCleaningService: (state, action: PayloadAction<CleaningServiceType>) => {
      state.cleaningServiceType = action.payload;
      if (action.payload === 'outsourced' || action.payload === 'clt_cleaner') {
        state.cleanlinessLevel = 100;
      }
    },
    updateCleanliness: (state, action: PayloadAction<number>) => {
      state.cleanlinessLevel = Math.max(0, Math.min(100, state.cleanlinessLevel + action.payload));
    },
    recordCondoViolation: (state) => {
      state.condoViolationsCount += 1;
      state.reputation = Math.max(0, state.reputation - 5);
      state.cleanlinessLevel = 45;
    },
    installComfortUpgrade: (state, action: PayloadAction<OfficeComfortUpgradeId>) => {
      if (!state.comfortUpgrades.includes(action.payload)) {
        state.comfortUpgrades.push(action.payload);
        if (action.payload === 'executive_decor') {
          state.reputation += 10;
        }
      }
    },
    relocateOffice: (state, action: PayloadAction<OfficeBuildingOption>) => {
      state.officeBuilding = action.payload;
      state.currentOfficeMaxDesks = action.payload.baseDesks;
      state.condoFee = action.payload.condoFee ?? 0;
      state.cleanlinessLevel = 100;
      state.condoViolationsCount = 0;
      state.physicalUnits = [
        {
          id: 'unit-main',
          name: `${action.payload.name} - Conjunto Principal`,
          roomName: 'Operações',
          desksCapacity: action.payload.baseDesks,
          monthlyRent: action.payload.monthlyRent,
          condoFee: action.payload.condoFee ?? 0,
          initialDeposit: action.payload.initialDeposit,
          isMainUnit: true,
        },
      ];
    },
    buyRawMaterials: (state, action: PayloadAction<{ units: number }>) => {
      state.rawMaterials += action.payload.units;
    },
    consumeRawMaterials: (state, action: PayloadAction<{ units: number }>) => {
      state.rawMaterials = Math.max(0, state.rawMaterials - action.payload.units);
    },
    setSelectedSupplier: (state, action: PayloadAction<string>) => {
      state.selectedSupplierId = action.payload;
    },
    setITSupportService: (state, action: PayloadAction<ITSupportServiceType>) => {
      state.itSupportService = action.payload;
    },
    setITSupportOption: (state, action: PayloadAction<string>) => {
      state.itSupportOptionId = action.payload;
    },
    updateProductPrice: (state, action: PayloadAction<{ productId: string; newPrice: number }>) => {
      const prod = state.products.find((p) => p.id === action.payload.productId);
      if (prod) {
        prod.salePrice = Math.max(1, Math.round(action.payload.newPrice * 100) / 100);
        const quest = state.quests.find((q) => q.id === 'ms_preco_produto');
        if (quest && !quest.isCompleted) {
          quest.currentCount = 1;
          quest.isCompleted = true;
        }
      }
    },
    addNewProduct: (state, action: PayloadAction<Product>) => {
      state.products.push(action.payload);
    },
    addProduct: (
      state,
      action: PayloadAction<Omit<Product, 'soldTotal'> & { soldTotal?: number }>
    ) => {
      state.products.push({
        ...action.payload,
        soldTotal: action.payload.soldTotal ?? 0,
      });
    },
    produceProductBatch: (
      state,
      action: PayloadAction<{ productId: string; batchUnits: number; rawMaterialsCost: number }>
    ) => {
      const prod = state.products.find((p) => p.id === action.payload.productId);
      if (prod && state.rawMaterials >= action.payload.rawMaterialsCost) {
        state.rawMaterials -= action.payload.rawMaterialsCost;
        prod.stock += action.payload.batchUnits;
      }
    },
    claimQuestReward: (state, action: PayloadAction<{ questId: string }>) => {
      const quest = state.quests.find((q) => q.id === action.payload.questId);
      if (quest && quest.isCompleted && !quest.claimed) {
        quest.claimed = true;
        applyXpAndLevelUp(state, quest.xpReward);
      }
    },
    updateQuestProgress: (
      state,
      action: PayloadAction<{ questId: string; increment?: number; setCount?: number }>
    ) => {
      const quest = state.quests.find((q) => q.id === action.payload.questId);
      if (quest && !quest.isCompleted) {
        if (action.payload.increment !== undefined) {
          quest.currentCount += action.payload.increment;
        } else if (action.payload.setCount !== undefined) {
          quest.currentCount = action.payload.setCount;
        }
        if (quest.currentCount >= quest.targetCount) {
          quest.currentCount = quest.targetCount;
          quest.isCompleted = true;
        }
      }
    },
    syncDailyRealQuests: (state, action: PayloadAction<{ realDate: string }>) => {
      if (state.lastDailyQuestRealDate !== action.payload.realDate) {
        state.lastDailyQuestRealDate = action.payload.realDate;
        const keptQuests = state.quests.filter((q) => q.type !== 'daily_real');
        const newDailyQuests = generateDailyQuestsForRealDate(action.payload.realDate);
        state.quests = [...keptQuests, ...newDailyQuests];
      }
    },
    unlockPresidentSkill: (state, action: PayloadAction<PresidentSkillId>) => {
      const skill = PRESIDENT_SKILLS_CATALOG.find((s) => s.id === action.payload);
      const cost = skill?.costPoints ?? 1;
      if (
        state.presidentSkillPoints >= cost &&
        !state.unlockedPresidentSkills.includes(action.payload)
      ) {
        state.presidentSkillPoints -= cost;
        state.unlockedPresidentSkills.push(action.payload);
      }
    },
    setPresidentProLabore: (state, action: PayloadAction<number>) => {
      state.president.proLaboreMonthly = Math.max(0, action.payload);
    },
    creditPresidentPersonalCash: (state, action: PayloadAction<number>) => {
      state.president.personalCash = (state.president.personalCash || 0) + action.payload;
    },
    buyPersonalAsset: (
      state,
      action: PayloadAction<{ assetId: PersonalAssetId; price: number; usePjCash?: boolean }>
    ) => {
      const currentCash = state.president.personalCash || 0;
      const currentAssets = state.president.personalAssets || [];
      const canBuy = action.payload.usePjCash || currentCash >= action.payload.price;
      if (canBuy && !currentAssets.includes(action.payload.assetId)) {
        if (!action.payload.usePjCash) {
          state.president.personalCash = currentCash - action.payload.price;
        }
        state.president.personalAssets = [...currentAssets, action.payload.assetId];

        if (action.payload.assetId === 'asset_cadeira_couro') {
          state.presidentSkillPoints += 1;
        } else if (action.payload.assetId === 'asset_carro_blindado') {
          state.reputation = Math.min(100, state.reputation + 25);
        }

        const quest = state.quests.find((q) => q.id === 'ms_primeiro_luxo');
        if (quest && !quest.isCompleted) {
          quest.currentCount = 1;
          quest.isCompleted = true;
        }
      }
    },
    launchMarketingCampaign: (
      state,
      action: PayloadAction<{ campaign: MarketingCampaignOption; delegatedLeaderId?: string | null }>
    ) => {
      state.activeMarketingCampaign = {
        id: action.payload.campaign.id,
        name: action.payload.campaign.name,
        daysRemaining: action.payload.campaign.durationDays,
        totalDuration: action.payload.campaign.durationDays,
        salesBoostPercent: action.payload.campaign.salesBoostPercent,
        delegatedLeaderId: action.payload.delegatedLeaderId || null,
      };
      const quest = state.quests.find((q) => q.id === 'ms_campanha_marketing');
      if (quest && !quest.isCompleted) {
        quest.currentCount = 1;
        quest.isCompleted = true;
      }
    },
    delegateMarketing: (state, action: PayloadAction<string | null>) => {
      state.marketingDelegatedLeaderId = action.payload;
    },
    tickMarketingDay: (state) => {
      if (state.activeMarketingCampaign) {
        state.activeMarketingCampaign.daysRemaining -= 1;
        if (state.activeMarketingCampaign.daysRemaining <= 0) {
          state.activeMarketingCampaign = null;
        }
      }
    },
    updateReputation: (state, action: PayloadAction<number>) => {
      state.reputation = Math.max(0, Math.min(100, state.reputation + action.payload));
    },
    resetCompanyState: () => {
      return initialState;
    },
    loadCompanyState: (_state, action: PayloadAction<CompanyState>) => {
      return {
        ...initialState,
        ...action.payload,
        president: {
          ...initialState.president,
          ...action.payload.president,
        },
        branches: Array.isArray(action.payload.branches) ? action.payload.branches : [],
        xp: Number.isFinite(action.payload.xp) ? Math.max(0, action.payload.xp) : initialState.xp,
        xpToNextLevel: Number.isFinite(action.payload.xpToNextLevel) && action.payload.xpToNextLevel >= 1
          ? action.payload.xpToNextLevel
          : initialState.xpToNextLevel,
      };
    },
    startPatentResearch: (state, action: PayloadAction<{ patentId: string }>) => {
      const patent = state.patents.find((p) => p.id === action.payload.patentId);
      if (patent) {
        patent.status = 'researching';
        state.activeResearchId = action.payload.patentId;
      }
    },
    advancePatentResearchDay: (state) => {
      if (state.activeResearchId) {
        const patent = state.patents.find((p) => p.id === state.activeResearchId);
        if (patent) {
          patent.researchDaysProgress += 1;
          if (patent.researchDaysProgress >= patent.researchDaysTotal) {
            patent.status = 'completed';
            state.activeResearchId = null;
          }
        }
      }
    },
    registerPatentINPI: (state, action: PayloadAction<{ patentId: string; day: number }>) => {
      const patent = state.patents.find((p) => p.id === action.payload.patentId);
      if (patent) {
        patent.status = 'registered_inpi';
        patent.registeredAtDay = action.payload.day;
        state.reputation = Math.min(100, state.reputation + 15);
      }
    },
    addPatentRoyaltiesEarned: (state, action: PayloadAction<number>) => {
      state.totalRoyaltiesEarned += action.payload;
    },
    setSatisfactionSurvey: (state, action: PayloadAction<SatisfactionSurveyReport>) => {
      state.lastSatisfactionSurvey = action.payload;
    },
    retaliateSurveyResponse: (state, action: PayloadAction<{ employeeId: string }>) => {
      if (state.lastSatisfactionSurvey) {
        const resp = state.lastSatisfactionSurvey.responses.find((r) => r.employeeId === action.payload.employeeId);
        if (resp) {
          resp.isRetaliated = true;
        }
      }
    },
    punishSurveyResponse: (state, action: PayloadAction<{ employeeId: string }>) => {
      if (state.lastSatisfactionSurvey) {
        const resp = state.lastSatisfactionSurvey.responses.find((r) => r.employeeId === action.payload.employeeId);
        if (resp) {
          resp.isPunished = true;
        }
      }
    },
    openBranch: (state, action: PayloadAction<BranchOffice>) => {
      if (!Array.isArray(state.branches)) {
        state.branches = [];
      }
      if (!state.branches.some((b) => b.regionId === action.payload.regionId)) {
        state.branches.push(action.payload);
      }
    },
    closeBranch: (state, action: PayloadAction<{ branchId: string }>) => {
      state.branches = (state.branches || []).filter((b) => b.id !== action.payload.branchId);
    },
    setBranchFocus: (
      state,
      action: PayloadAction<{ branchId: string; focus: BranchOperationalFocus }>
    ) => {
      const branch = (state.branches || []).find((b) => b.id === action.payload.branchId);
      if (branch) {
        branch.focus = action.payload.focus;
      }
    },
    assignBranchManager: (
      state,
      action: PayloadAction<{ branchId: string; employeeId: string | null }>
    ) => {
      const { branchId, employeeId } = action.payload;
      if (!Array.isArray(state.branches)) return;
      if (employeeId !== null) {
        state.branches.forEach((b) => {
          if (b.id !== branchId && b.managerEmployeeId === employeeId) {
            b.managerEmployeeId = null;
          }
        });
      }
      const target = state.branches.find((b) => b.id === branchId);
      if (target) {
        target.managerEmployeeId = employeeId;
      }
    },
    settleBranchesDay: (
      state,
      action: PayloadAction<{ day: number; results: BranchDailyPerformanceResult[] }>
    ) => {
      const { day, results } = action.payload;
      if (!Array.isArray(state.branches)) return;
      results.forEach((res) => {
        const branch = state.branches.find((b) => b.id === res.branchId);
        if (!branch || branch.lastSettledDay === day) return;
        branch.lastDayRevenue = res.revenue;
        branch.lastDayExpense = res.fixedCost + res.incidentCost;
        branch.lastDayProfit = res.netProfit;
        branch.lastDayEfficiency = res.efficiencyPct;
        branch.health = res.nextHealth;
        branch.morale = res.nextMorale;
        branch.chaosLevel = res.nextChaosLevel;
        branch.status = res.nextStatus;
        branch.daysOpen += 1;
        branch.lastSettledDay = day;
        if (res.incidentSummary) {
          branch.lastIncidentSummary = res.incidentSummary;
        }
      });
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fireEmployee, (state, action) => {
      (state.branches || []).forEach((b) => {
        if (b.managerEmployeeId === action.payload.employeeId) {
          b.managerEmployeeId = null;
        }
      });
    });
    builder.addCase(triggerIndirectTerminationLawsuit, (state, action) => {
      (state.branches || []).forEach((b) => {
        if (b.managerEmployeeId === action.payload.employeeId) {
          b.managerEmployeeId = null;
        }
      });
    });
  },
});

export const {
  setCompanyName,
  setupNewCompany,
  updatePresidentMood,
  addXP,
  buyWorkstation,
  upgradeWorkstationComputer,
  repairWorkstation,
  breakWorkstation,
  breakRandomWorkstation,
  repairAllWorkstations,
  assignWorkstation,
  produceStock,
  recordSale,
  unlockDepartment,
  assignDepartmentLeader,
  toggleDelegationDirective,
  setDepartmentDirectives,
  expandOfficeCapacity,
  rentAdditionalUnit,
  setCleaningService,
  updateCleanliness,
  recordCondoViolation,
  installComfortUpgrade,
  relocateOffice,
  updateReputation,
  resetCompanyState,
  loadCompanyState,
  buyRawMaterials,
  consumeRawMaterials,
  setSelectedSupplier,
  setITSupportService,
  setITSupportOption,
  updateProductPrice,
  addNewProduct,
  addProduct,
  produceProductBatch,
  claimQuestReward,
  updateQuestProgress,
  syncDailyRealQuests,
  unlockPresidentSkill,
  setPresidentProLabore,
  creditPresidentPersonalCash,
  buyPersonalAsset,
  launchMarketingCampaign,
  delegateMarketing,
  tickMarketingDay,
  startPatentResearch,
  advancePatentResearchDay,
  registerPatentINPI,
  addPatentRoyaltiesEarned,
  setSatisfactionSurvey,
  retaliateSurveyResponse,
  punishSurveyResponse,
  openBranch,
  closeBranch,
  setBranchFocus,
  assignBranchManager,
  settleBranchesDay,
} = companySlice.actions;

export default companySlice.reducer;
