export type GameSpeed = 0 | 1 | 2 | 3;

export type GameScreenMode = 'main_menu' | 'new_game_wizard' | 'game_dashboard';

export type DayCyclePhase = 'planning' | 'working' | 'recap';

export type SalesChannel = 'online' | 'loja_fisica' | 'hibrido';

export interface PresidentCustomization {
  name: string;
  skinToneIndex: number;
  hairColorIndex: number;
  hairStyle: 'short' | 'executive' | 'slick' | 'long' | 'bald';
  facialHair: 'none' | 'mustache' | 'beard' | 'goatee';
  suitColorIndex: number;
  tieColorIndex: number;
  glasses: 'none' | 'square' | 'metal' | 'round';
  mood?: 'normal' | 'happy' | 'stressed' | 'tired';
}

export interface OfficeExpansionPlan {
  cost: number;
  addedDesks: number;
  rentIncrease?: number;
  description: string;
}

export interface OfficePhysicalUnit {
  id: string;
  name: string;        // Ex: "Conjunto 401 (Principal)", "Sala 402 (Anexo B)"
  roomName: string;    // Ex: "Operações", "Anexo B"
  desksCapacity: number;
  monthlyRent: number;
  condoFee: number;
  initialDeposit: number;
  isMainUnit: boolean;
}

export interface OfficeBuildingOption {
  id: string;
  name: string;
  description: string;
  monthlyRent: number;
  condoFee: number;        // Taxa de condomínio predial mensal (R$ 0 na garagem)
  baseDesks: number;       // Capacidade física inicial
  maxDesks: number;        // Teto máximo com anexos/salas adicionais
  isExpandable: boolean;
  expansionPlan?: OfficeExpansionPlan;
  initialDeposit: number;
  prestigeLevel: number;
  perks: string[];
}

export type CleaningServiceType = 'none' | 'clt_cleaner' | 'outsourced';

export type OfficeComfortUpgradeId = 'ac_central' | 'gourmet_coffee' | 'soundproof' | 'executive_decor';

export interface OfficeComfortUpgrade {
  id: OfficeComfortUpgradeId;
  name: string;
  cost: number;
  description: string;
  perkSummary: string;
  icon: string;
}

export interface DayRecapData {
  day: number;
  month: number;
  grossRevenue: number;
  operatingExpenses: number;
  netProfit: number;
  unitsSold: number;
  incidentsCount: number;
  moraleAverage: number;
  notableEvent?: string;
}

export interface GameTime {
  hour: number; // 8 to 18 (business hours) or 0 to 23
  day: number;  // 1 to 30
  month: number;// 1 to 12
  year: number; // 1, 2, ...
  totalDays: number;
}

export interface WorkshiftSettings {
  startHour: number; // Ex: 8 ou 9
  endHour: number;   // Ex: 17 ou 18
}

export type EmployeeRole =
  | 'estagiario'
  | 'auxiliar'
  | 'assistente'
  | 'analista'
  | 'coordenador'
  | 'supervisor'
  | 'gerente'
  | 'diretor'
  | 'vice_presidente';

export type DepartmentType =
  | 'Geral'
  | 'Producao'
  | 'Vendas'
  | 'RH'
  | 'Financeiro'
  | 'Juridico';

export type DelegationDirective =
  | 'auto_restock'      // Compra matéria-prima se estoque < 20%
  | 'wellness_breaks'   // Envia funcionário exausto para café
  | 'error_supervision';// Reduz quebra de mobília

export interface DepartmentDelegation {
  department: DepartmentType;
  assignedLeaderId: string | null;
  activeDirectives: DelegationDirective[];
}

export type EmployeeStatus =
  | 'working'
  | 'toilet'
  | 'coffee'
  | 'gossiping'
  | 'slacking'
  | 'in_meeting'
  | 'requesting_leave'
  | 'requesting_raise'
  | 'incident'
  | 'not_arrived'
  | 'arriving';

export interface EmployeeSkills {
  competence: number; // 1 - 100
  loyalty: number;    // 1 - 100
  drama: number;      // 1 - 100 (fofocas, intrigas)
  initiative: number; // 1 - 100 (chance de agir fora do escopo)
}

export type EmployeeDailyTask =
  | 'normal'
  | 'focus_productivity'
  | 'focus_sales'
  | 'wellness_rest'
  | 'training'
  | 'cleaning';

export type RelationshipKind = 'amigo' | 'rival' | 'romance' | 'neutro';

export interface Employee {
  id: string;
  name: string;
  avatarSeed: number;
  role: EmployeeRole;
  department: DepartmentType;
  salary: number;
  contractType: 'CLT';
  needsWorkstation: boolean;
  workstationId: string | null;
  morale: number;        // 0 - 100
  energy: number;        // 0 - 100
  productivity: number;  // 0 - 100
  skills: EmployeeSkills;
  status: EmployeeStatus;
  dailyTask?: EmployeeDailyTask;
  currentThought: string;
  hiredAtDay: number;
  relationshipIds: Record<string, RelationshipKind>;
  relationshipScores?: Record<string, number>;
}

export type ProductDifficulty = 'facil' | 'medio' | 'dificil';

export interface Product {
  id: string;
  name: string;
  category: string;
  difficulty: ProductDifficulty;
  productionCost: number; // Custo de fabricação/compra
  salePrice: number;      // Preço de venda praticado
  demandRate: number;     // Demanda de mercado
  stock: number;          // Quantidade em estoque
  soldTotal: number;      // Total vendido
}

export interface Workstation {
  id: string;
  roomName: string;
  name: string;
  assignedEmployeeId: string | null;
  isBroken: boolean;
  qualityLevel: number; // 1: basica, 2: confortavel, 3: executiva
}

export interface BankLoan {
  principal: number;
  interestRateMonthly: number; // Ex: 0.035 (3.5% a.m.)
  monthlyInstallment: number;
  remainingInstallments: number;
  totalDebtRemaining: number;
}

export interface FinancialRecord {
  id: string;
  day: number;
  month: number;
  type: 'revenue' | 'expense';
  category: 'vendas' | 'salarios' | 'aluguel' | 'banco' | 'equipamentos' | 'juridico' | 'fornecedores' | 'outros';
  amount: number;
  description: string;
}

export interface Lawsuit {
  id: string;
  employeeId: string;
  employeeName: string;
  dismissalType: 'justa_causa' | 'sem_justa_causa' | 'pedido_demissao';
  reason: string;
  claimedAmount: number;
  assignedLawyerId?: string | null;
  status: 'pending' | 'hearing' | 'settled' | 'verdict_given';
  verdict?: {
    indemnificationPaid: number;
    reinstated: boolean;
    judgeNotes: string;
  };
}

export interface GameNotification {
  id: string;
  time: { day: number; hour: number };
  title: string;
  message: string;
  type: 'info' | 'warning' | 'danger' | 'success' | 'narrative';
  read: boolean;
  actionRequired?: boolean;
}

export interface UrgentAlertAction {
  id: string;
  label: string;
  tone: 'emergency' | 'neutral';
  actionType: 'dismiss' | 'inject_capital' | 'repair_all' | 'counter_offer' | 'hire_cleaning_urgent';
}

export interface UrgentAlert {
  id: string;
  type: 'insolvency' | 'debt_due' | 'critical_break' | 'key_quitting';
  title: string;
  description: string;
  actions: UrgentAlertAction[];
}

export type ExecutiveTone = '[Diplomático]' | '[Autoritário]' | '[Pragmático]' | '[Empático]';

export interface DialogueChoice {
  id: string;
  tone: ExecutiveTone;
  text: string;
  consequenceSummary: string;
  effects: {
    moraleDelta?: number;
    productivityDelta?: number;
    loyaltyDelta?: number;
    cashDelta?: number;
    statusOverride?: EmployeeStatus;
  };
}

export interface ActiveDialogue {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  avatarSeed: number;
  triggerTrait: 'competence' | 'loyalty' | 'drama' | 'initiative';
  situationText: string;
  choices: DialogueChoice[];
}

export interface OfficeEventSocialContext {
  actorEmployeeId: string;
  targetEmployeeId?: string;
  relationshipKind?: RelationshipKind;
}
