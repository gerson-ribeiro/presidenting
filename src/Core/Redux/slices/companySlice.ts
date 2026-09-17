import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  Workstation,
  Product,
  DepartmentType,
  DepartmentDelegation,
  DelegationDirective,
} from '@/Shared/Types';

export interface CompanyState {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  reputation: number;
  workstations: Workstation[];
  products: Product[];
  departments: Record<DepartmentType, boolean>;
  delegations: Record<DepartmentType, DepartmentDelegation>;
}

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
  {
    id: 'desk-3',
    roomName: 'Administrativo',
    name: 'Mesa de Coordenação',
    assignedEmployeeId: null,
    isBroken: false,
    qualityLevel: 2,
  },
  {
    id: 'desk-4',
    roomName: 'Diretoria',
    name: 'Mesa Presidencial',
    assignedEmployeeId: null,
    isBroken: false,
    qualityLevel: 3,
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

const initialState: CompanyState = {
  name: 'Presidenting Corp',
  level: 1,
  xp: 0,
  xpToNextLevel: 1000,
  reputation: 50,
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
};

export const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    setCompanyName: (state, action: PayloadAction<string>) => {
      state.name = action.payload;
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
        name: `Estação de Trabalho #${state.workstations.length + 1}`,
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
    loadCompanyState: (_state, action: PayloadAction<CompanyState>) => {
      return action.payload;
    },
  },
});

export const {
  setCompanyName,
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
  loadCompanyState,
} = companySlice.actions;

export default companySlice.reducer;
