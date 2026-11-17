export type GameSpeed = 0 | 1 | 2 | 3;

export type GameDifficulty = 'normal' | 'dificil' | 'musk_must_die';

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
  personalCash?: number;
  proLaboreMonthly?: number;
  personalAssets?: PersonalAssetId[];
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

export interface EmployeeSaleRecord {
  clientName: string;
  units: number;
  revenue: number;
  productName: string;
}

export interface EmployeeDayRecord {
  employeeId: string;
  employeeName: string;
  role: EmployeeRole;
  department: DepartmentType;
  unitsProduced: number;
  salesCount: number;
  salesRevenue: number;
  salesClients: EmployeeSaleRecord[];
  consultingRevenue: number;
  activitySummary: string;
  dailySalary?: number;
}

export interface CommercialInquiry {
  id: string;
  day: number;
  clientName: string;
  clientType: 'empresa_privada' | 'prefeitura' | 'orgao_publico' | 'startup' | 'multinacional';
  productOrService: string;
  quantityRequested: number;
  offeredPricePerUnit: number;
  totalValue: number;
  isInvestigated: boolean;
  investigationReason?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
}

export interface PublicTender {
  id: string;
  city: string;
  title: string;
  description: string;
  payoutTotal: number;
  dailyRevenue: number;
  requiredReputation: number;
  minTeamSize: number;
  durationDays: number;
  daysRemaining: number;
  penaltyForFailure: number;
  status: 'open' | 'active' | 'completed' | 'failed';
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
  employeeRecords?: EmployeeDayRecord[];
  commercialInquiries?: CommercialInquiry[];
  branchRecords?: BranchDayRecord[];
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
  | 'Juridico'
  | 'TI';

export type DelegationDirective =
  | 'auto_restock'      // Compra matéria-prima se estoque < 20%
  | 'wellness_breaks'   // Envia funcionário exausto para café
  | 'error_supervision';// Reduz quebra de mobília

export interface DepartmentDelegation {
  department: DepartmentType;
  assignedLeaderId: string | null;
  activeDirectives: DelegationDirective[];
}

export type EmployeeDelegatedRole =
  | 'none'
  | 'purchasing_manager'    // Gestor de Compras & Suprimentos
  | 'production_supervisor'  // Supervisor de Linha de Produção
  | 'pricing_manager'        // Gestor de Preços e Margem
  | 'treasury_manager'       // Tesoureiro e Contas a Pagar
  | 'legal_counsel'          // Assessor Jurídico e Compliance
  | 'market_trader'          // Operador de Ações e Bolsa
  | 'it_technician';         // Técnico de Suporte de TI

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
  | 'arriving'
  | 'late'
  | 'absent';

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

export type ExperienceLevel = 'estagiario' | 'junior' | 'pleno' | 'senior' | 'especialista';

export type RelationshipKind = 'amigo' | 'rival' | 'romance' | 'neutro';

export interface Employee {
  id: string;
  name: string;
  avatarSeed: number;
  role: EmployeeRole;
  department: DepartmentType;
  experienceLevel?: ExperienceLevel;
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
  delegatedRole?: EmployeeDelegatedRole;
  preferredDepartment?: DepartmentType;
  dislikedDepartment?: DepartmentType;
  isPunishedTransfer?: boolean;
  absentDaysCount?: number;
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
  rawMaterialsPerUnit?: number; // Insumos necessários por unidade
}

export interface Supplier {
  id: string;
  name: string;
  unitPrice: number;        // Custo por unidade de matéria-prima (R$)
  minBatch: number;         // Lote mínimo para compra
  deliveryDays: number;     // Prazo de entrega (0 = imediata)
  reliability: number;      // 0 a 100 (confiabilidade da entrega)
  description: string;
  badge: string;
}

export type ITSupportServiceType = 'none' | 'clt_technician' | 'outsourced';

export interface ITOutsourcedOption {
  id: string;
  name: string;
  providerName: string;
  monthlyCost: number;
  sla: string;
  description: string;
  benefits: string[];
  incidentReductionPct: number;
  badge: string;
}

export type ComputerDeviceType = 'desktop' | 'notebook';
export type OperatingSystemType = 'Linux' | 'Windows' | 'macOS';
export type HardwareTier = 'entry' | 'mid' | 'high' | 'ultra';

export interface ComputerConfig {
  deviceType: ComputerDeviceType;
  modelName: string;
  os: OperatingSystemType;
  cpu: string;
  ramGb: number;
  storage: string;
  hardwareCost: number;
  osCost: number;
  totalCost: number;
  description: string;
  tier: HardwareTier;
  isPreset?: boolean;
}

export interface Workstation {
  id: string;
  roomName: string;
  name: string;
  assignedEmployeeId: string | null;
  isBroken: boolean;
  qualityLevel: number; // 1: basica, 2: confortavel, 3: executiva
  computerType?: ComputerDeviceType;
  computerModel?: string;
  os?: OperatingSystemType;
  cpu?: string;
  ramGb?: number;
  storage?: string;
  computerCost?: number;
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

export type LawsuitClaimCategory =
  | 'reversao_justa_causa'
  | 'horas_extras'
  | 'assedio_moral'
  | 'rescisao_indireta'
  | 'desvio_funcao'
  | 'perseguicao_satisfacao';

export type HearingPhase = 'conciliation' | 'defense' | 'verdict';

export interface DefenseArgumentOption {
  id: string;
  title: string;
  description: string;
  riskReward: string;
  winRateDelta: number;
  costPenaltyMultiplier: number;
}

export interface ExEmployeeSnapshot {
  id: string;
  name: string;
  avatarSeed: number;
  salary: number;
  role: EmployeeRole;
  department: DepartmentType;
  experienceLevel?: ExperienceLevel;
  skills: EmployeeSkills;
}

export interface Lawsuit {
  id: string;
  employeeId: string;
  employeeName: string;
  dismissalType: 'justa_causa' | 'sem_justa_causa' | 'pedido_demissao';
  claimCategory?: LawsuitClaimCategory;
  reason: string;
  claimedAmount: number;
  assignedLawyerId?: string | null;
  lawyerType?: 'internal' | 'external' | 'president';
  lawyerCost?: number;
  status: 'pending' | 'hearing' | 'settled' | 'verdict_given';
  filedAtDay?: number;
  hearingDay?: number;
  exEmployeeSnapshot?: ExEmployeeSnapshot;
  verdict?: {
    indemnificationPaid: number;
    reinstated: boolean;
    judgeNotes: string;
    verdictType?: 'improcedente' | 'procedente_parcial' | 'procedente_total';
  };
}

export interface CourtHearingState {
  lawsuitId: string;
  phase: HearingPhase;
  settlementOffer: number;
  settlementRejected?: boolean;
  selectedDefenseId?: string;
  judgeDialog: string;
  claimantDialog: string;
  companyDialog?: string;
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

export type ExecutiveTone = '[Diplomático]' | '[Autoritário]' | '[Pragmático]' | '[Empático]' | '[Investigativo]';

export interface DialogueChoice {
  id: string;
  tone: ExecutiveTone;
  text: string;
  consequenceSummary: string;
  effects: {
    moraleDelta?: number;
    productivityDelta?: number;
    loyaltyDelta?: number;
    dramaDelta?: number;
    competenceDelta?: number;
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
  triggerTrait: 'competence' | 'loyalty' | 'drama' | 'initiative' | 'it_support' | 'contract' | 'corporate_slice_of_life';
  situationText: string;
  choices: DialogueChoice[];
}

export type OfficeEventSeverity = 'low' | 'medium' | 'high';

export interface OfficeEventSocialContext {
  actorEmployeeId: string;
  targetEmployeeId?: string;
  relationshipKind?: RelationshipKind;
}

export interface OfficeEventEffects {
  cashDelta?: number;              // Valor positivo ou negativo em B$
  moraleDelta?: number;            // Impacto geral na moral da equipe
  energyDelta?: number;            // Impacto geral na energia da equipe
  productivityDelta?: number;      // Impacto na produtividade da equipe
  reputationDelta?: number;        // Impacto na reputação da empresa
  cleanlinessDelta?: number;       // Impacto na limpeza predial
  dramaDelta?: number;             // Impacto no drama/fofoca da equipe
  breakRandomWorkstation?: boolean;// Se quebra 1 estação de trabalho aleatória
  repairWorkstations?: boolean;    // Se repara todas as estações quebradas
  abortWorkshift?: boolean;        // Se encerra o expediente prematuramente
  relationshipScoreDelta?: number;
  relationshipKind?: RelationshipKind;
  targetEmployeeMoraleDelta?: number;
  targetEmployeeEnergyDelta?: number;
  targetEmployeeProductivityDelta?: number;
  targetEmployeeDramaDelta?: number;
}

export interface OfficeEventChoice {
  id: string;
  title: string;
  description: string;
  cost?: number;                   // Custo direto em B$
  consequenceSummary: string;      // Resumo em texto da consequência
  effects: OfficeEventEffects;
}

export interface OfficeEvent {
  id: string;
  title: string;
  category: 'infra' | 'equipe' | 'operacao' | 'fiscalizacao' | 'cotidiano';
  severity: OfficeEventSeverity;
  icon: string;
  situationDescription: string;
  choices: OfficeEventChoice[];
  minEmployeesRequired?: number;
  minDayRequired?: number;
  socialContext?: OfficeEventSocialContext;
}

export type NavigationTab =
  | 'office'
  | 'finance'
  | 'employees'
  | 'products'
  | 'marketing'
  | 'legal'
  | 'market'
  | 'cabinet'
  | 'quests';

export interface ConsultingDemand {
  id: string;
  title: string;
  description: string;
  dailyPayment: number;
  durationDays: number;
  minCompetence: number;
}

export interface CompetitorCompany {
  id: string;
  name: string;
  ticker: string;
  sector: 'Tecnologia' | 'Varejo' | 'Consultoria' | 'Indústria' | 'Finanças' | 'Energia' | 'Construção' | 'Saúde';
  description: string;
  valuation: number;
  reputation: number; // 0-100
  stockPrice: number;
  stockPriceYesterday: number;
  priceHistory: number[];
  employeesCount: number;
  keyEmployees: Array<{
    id: string;
    name: string;
    role: string;
    competence: number;
    avatarSeed: number;
  }>;
  consultingDemand?: ConsultingDemand | null;
  complianceStatus: 'idonea' | 'investigada' | 'cancelada_publicamente';
  scandalDescription?: string;
  riskPenaltyNotice?: string;
  totalShares: number;
  takeoverStatus?: 'independent' | 'subsidiary' | 'merged' | 'liquidated';
  subsidiaryProfitDaily: number;
  appointedLeaderId?: string | null;
  isPoisonPillActive?: boolean;
}

export interface ActiveConsultingContract {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  dailyPayment: number;
  totalDuration: number;
  daysRemaining: number;
  clientSatisfaction: number; // 0-100
  totalRevenueGenerated: number;
}

export interface StockHolding {
  companyId: string;
  sharesCount: number;
  totalInvested: number;
  averagePrice: number;
}

export interface CorporateEspionageReport {
  id: string;
  companyId: string;
  companyName: string;
  ticker: string;
  day: number;
  reportType: 'insider_earnings' | 'insider_scandal' | 'takeover_vulnerability';
  headlinePreview: string;
  priceForecast: string;
  actionAdvice: string;
  cost: number;
}

export interface MarketNewsArticle {
  id: string;
  day: number;
  headline: string;
  companyId?: string;
  companyName?: string;
  ticker?: string;
  category: 'earnings' | 'rumor' | 'partnership' | 'macro';
  sentiment: 'bullish' | 'bearish' | 'neutral';
  expectedChangePercent: number;
  body: string;
}

export interface MacroeconomicShockEffects {
  rawMaterialCostMultiplier?: number;
  productionMultiplier?: number;
  salesDemandMultiplier?: number;
  stockMarketVolatility?: number;
  sectorStockImpactPercent?: number;
  dailyOverheadCost?: number;
  employeeMoraleDeltaPerDay?: number;
  cleaningDirtMultiplier?: number;
}

export interface MacroeconomicShock {
  id: string;
  title: string;
  headline: string;
  description: string;
  humorousQuote: string;
  sector: 'Geral' | 'Tecnologia' | 'Varejo' | 'Consultoria' | 'Indústria' | 'Finanças' | 'Energia' | 'Construção' | 'Saúde' | 'RH';
  durationDays: number;
  daysRemaining: number;
  severity: 'leve' | 'moderada' | 'caotica';
  icon: string;
  effects: MacroeconomicShockEffects;
}

export interface MarketState {
  competitors: CompetitorCompany[];
  portfolio: Record<string, StockHolding>;
  activeConsulting: ActiveConsultingContract[];
  todayNews: MarketNewsArticle[];
  hasReadNewspaperToday: boolean;
  isNewspaperModalOpen: boolean;
  tenders: PublicTender[];
  activeTenders: PublicTender[];
  commercialInquiries: CommercialInquiry[];
  totalTakeoverProfitsEarned: number;
  espionageReports: CorporateEspionageReport[];
  activeMacroShock?: MacroeconomicShock | null;
  macroShocksHistory?: string[];
  lastDayContamination?: {
    companyName: string;
    reason: string;
    reputationLost: number;
  } | null;
}

// ==========================================
// MISSÕES & TUTORIAIS COM RECOMPENSAS EM XP
// ==========================================
export type QuestType = 'milestone' | 'daily_real';
export type QuestCategory = 'onboarding' | 'vendas' | 'equipe' | 'infra' | 'marketing';

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  category: QuestCategory;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  claimed: boolean;
  xpReward: number; // Apenas XP para subir nível! Sem dinheiro mágico do nada
  realDate?: string; // Para missões diárias do dia real (ex: "2026-09-20")
}

// ==========================================
// ÁRVORE DE HABILIDADES DO PRESIDENTE
// ==========================================
export type PresidentSkillId =
  | 'skill_bronca_sem_culpa'
  | 'skill_oratoria_vendas'
  | 'skill_negociacao_insumos'
  | 'skill_contabilidade_esperta'
  | 'skill_cafe_turbinado'
  | 'skill_lideranca_exemplar'
  | 'skill_intuicao_gestor';

export interface PresidentSkill {
  id: PresidentSkillId;
  name: string;
  description: string;
  costPoints: number;
  tier: 1 | 2 | 3;
  icon: string;
  effectSummary: string;
}

// ==========================================
// PRÓ-LABORE & BENS DE LUXO DO PRESIDENTE
// ==========================================
export type PersonalAssetId =
  | 'asset_caneta_ouro'
  | 'asset_cadeira_couro'
  | 'asset_terno_italiano'
  | 'asset_relogio_suico'
  | 'asset_cafeteira_gabinete'
  | 'asset_carro_blindado'
  | 'asset_cobertura_luxo';

export interface PersonalAsset {
  id: PersonalAssetId;
  name: string;
  description: string;
  price: number; // Pago exclusivamente com a conta pessoal do Presidente
  icon: string;
  perkSummary: string;
  narrativeDescription: string;
}

// ==========================================
// CAMPANHAS DE MARKETING & PUBLICIDADE
// ==========================================
export type MarketingCampaignId =
  | 'camp_panfletagem'
  | 'camp_redes_sociais'
  | 'camp_outdoor'
  | 'camp_influenciador';

export interface MarketingCampaignOption {
  id: MarketingCampaignId;
  name: string;
  description: string;
  cost: number;
  durationDays: number;
  salesBoostPercent: number; // Ex: 25 para +25% de demanda
  icon: string;
}

export interface ActiveMarketingCampaign {
  id: MarketingCampaignId;
  name: string;
  daysRemaining: number;
  totalDuration: number;
  salesBoostPercent: number;
  delegatedLeaderId?: string | null;
}

// ==========================================
// PESQUISA DE SATISFAÇÃO INTERNA & CLIMA
// ==========================================
export type SatisfactionCategory =
  | 'computador'
  | 'ar_condicionado'
  | 'cafe_copa'
  | 'salario'
  | 'chefia_toxica'
  | 'limpeza'
  | 'geral';

export interface SatisfactionSurveyResponse {
  employeeId: string;
  employeeName: string;
  avatarSeed: number;
  role: EmployeeRole;
  department: DepartmentType;
  rating: number; // 1 to 10
  category: SatisfactionCategory;
  feedbackText: string;
  suggestedImprovement: string;
  isRetaliated?: boolean;
  isPunished?: boolean;
}

export interface SatisfactionSurveyReport {
  id: string;
  day: number;
  averageRating: number;
  totalResponses: number;
  responses: SatisfactionSurveyResponse[];
  generalVerdict: 'Excelente Clima' | 'Estável com Reclamações' | 'Clima Tóxico & Alto Risco';
}

// ==========================================
// P&D & PATENTES INDUSTRIAIS (INPI)
// ==========================================
export type PatentCategory =
  | 'tecnologia'
  | 'producao'
  | 'vendas'
  | 'rh_juridico'
  | 'sustentabilidade';

export type PatentStatus = 'locked' | 'researching' | 'completed' | 'registered_inpi';

export interface PatentTech {
  id: string;
  name: string;
  category: PatentCategory;
  description: string;
  researchCost: number;
  researchDaysTotal: number;
  researchDaysProgress: number;
  inpiRegistrationCost: number;
  dailyRoyaltiesRevenue: number;
  perkSummary: string;
  icon: string;
  status: PatentStatus;
  registeredAtDay?: number;
}

export type BranchOperationalFocus = 'producao' | 'vendas' | 'pd_suporte';

export type BranchStatus = 'active' | 'crisis';

export interface BranchRegionOption {
  id: string;
  city: string;
  state: string;
  nickname: string;
  description: string;
  humorousFlavor: string;
  requiredCompanyLevel: number;
  depositCost: number;
  furnitureCost: number;
  openingCost: number;
  dailyFixedCost: number;
  baseDailyRevenue: number;
  suggestedFocus: BranchOperationalFocus;
  focusMultipliers: Record<BranchOperationalFocus, number>;
  moraleDecayModifier: number;
  chaosGainModifier: number;
  icon: string;
}

export interface BranchOffice {
  id: string;
  regionId: string;
  name: string;
  city: string;
  state: string;
  focus: BranchOperationalFocus;
  managerEmployeeId: string | null;
  health: number;
  morale: number;
  chaosLevel: number;
  dailyFixedCost: number;
  lastDayRevenue: number;
  lastDayExpense: number;
  lastDayProfit: number;
  lastDayEfficiency: number;
  daysOpen: number;
  openedAtDay: number;
  lastSettledDay: number;
  status: BranchStatus;
  lastIncidentSummary?: string;
}

export interface BranchDayRecord {
  branchId: string;
  branchName: string;
  city: string;
  state: string;
  focus: BranchOperationalFocus;
  managerName: string | null;
  revenue: number;
  fixedCost: number;
  incidentCost: number;
  netProfit: number;
  efficiencyPct: number;
  chaosLevel: number;
  status: BranchStatus;
  incidentSummary?: string;
}

export interface BranchActionValidation {
  allowed: boolean;
  reason?: string;
}

