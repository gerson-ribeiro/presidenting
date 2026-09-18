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
} from '@/Shared/Types';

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
  },
  {
    id: 'desk-2',
    roomName: 'Operações',
    name: 'Mesa Operacional 02',
    assignedEmployeeId: null,
    isBroken: false,
    qualityLevel: 1,
  },
];

const initialDelegations: Record<DepartmentType, DepartmentDelegation> = {
  Geral: { department: 'Geral', assignedLeaderId: null, activeDirectives: [] },
  Producao: { department: 'Producao', assignedLeaderId: null, activeDirectives: [] },
  Vendas: { department: 'Vendas', assignedLeaderId: null, activeDirectives: [] },
  RH: { department: 'RH', assignedLeaderId: null, activeDirectives: [] },
  Financeiro: { department: 'Financeiro', assignedLeaderId: null, activeDirectives: [] },
  Juridico: { department: 'Juridico', assignedLeaderId: null, activeDirectives: [] },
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
  },
  delegations: initialDelegations,
  condoFee: defaultOffice.condoFee,
  cleanlinessLevel: 100,
  cleaningServiceType: 'none',
  condoViolationsCount: 0,
  physicalUnits: initialPhysicalUnits,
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
      state.president = action.payload.president;
      state.officeBuilding = action.payload.officeBuilding;
      state.currentOfficeMaxDesks = action.payload.officeBuilding.baseDesks;
      state.comfortUpgrades = [];
      state.salesChannel = action.payload.salesChannel;
      state.workstations = action.payload.workstations;
      state.products = action.payload.products;
      state.level = 1;
      state.xp = 0;
      state.reputation = action.payload.officeBuilding.prestigeLevel * 25;
      state.condoFee = action.payload.officeBuilding.condoFee ?? 0;
      state.cleanlinessLevel = 100;
      state.cleaningServiceType = 'none';
      state.condoViolationsCount = 0;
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
      state.xp += action.payload;
      while (state.xp >= state.xpToNextLevel) {
        state.xp -= state.xpToNextLevel;
        state.level += 1;
        state.xpToNextLevel = Math.round(state.xpToNextLevel * 1.5);
      }
    },
    buyWorkstation: (state, action: PayloadAction<{ roomName: string; qualityLevel: number }>) => {
      const nextId = `desk-${state.workstations.length + 1}`;
      state.workstations.push({
        id: nextId,
        roomName: action.payload.roomName,
        name: `Estação #${state.workstations.length + 1}`,
        assignedEmployeeId: null,
        isBroken: false,
        qualityLevel: action.payload.qualityLevel,
      });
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
    resetCompanyState: () => {
      return initialState;
    },
    loadCompanyState: (_state, action: PayloadAction<CompanyState>) => {
      return action.payload;
    },
  },
});

export const {
  setCompanyName,
  setupNewCompany,
  updatePresidentMood,
  addXP,
  buyWorkstation,
  repairWorkstation,
  breakWorkstation,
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
  resetCompanyState,
  loadCompanyState,
} = companySlice.actions;

export default companySlice.reducer;
