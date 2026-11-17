import type { BranchOperationalFocus, BranchRegionOption, EmployeeRole } from '@/Shared/Types';

export const BRANCH_MIN_COMPANY_LEVEL = 2;
export const BRANCH_OPENING_XP_REWARD = 120;
export const BRANCH_OPENING_REPUTATION_REWARD = 5;
export const BRANCH_CLOSURE_PENALTY_DAYS = 5;
export const BRANCH_SALES_BONUS_PER_UNIT_PCT = 8;
export const BRANCH_SALES_BONUS_MAX_PCT = 24;

export const BRANCH_MANAGER_ELIGIBLE_ROLES: EmployeeRole[] = [
  'coordenador',
  'supervisor',
  'gerente',
  'diretor',
  'vice_presidente',
];

export const BRANCH_FOCUS_METADATA: Record<
  BranchOperationalFocus,
  {
    label: string;
    shortLabel: string;
    icon: string;
    description: string;
    revenueMultiplier: number;
  }
> = {
  producao: {
    label: 'Produção Regional',
    shortLabel: 'Produção',
    icon: '🏭',
    description: 'Foca em manufatura local. Converte matéria-prima em unidades extras no catálogo.',
    revenueMultiplier: 0.95,
  },
  vendas: {
    label: 'Vendas & Expansão Comercial',
    shortLabel: 'Vendas',
    icon: '💼',
    description: 'Maximiza receita direta e gera +8% de demanda comercial na Sede (máx. +24%).',
    revenueMultiplier: 1.35,
  },
  pd_suporte: {
    label: 'P&D & Suporte Técnico',
    shortLabel: 'P&D / Suporte',
    icon: '🔬',
    description: 'Acelera pesquisa de patentes ativas e fortalece reputação corporativa.',
    revenueMultiplier: 0.75,
  },
};

export const BRANCH_REGIONS_CATALOG: BranchRegionOption[] = [
  {
    id: 'campinas_sp',
    city: 'Campinas',
    state: 'SP',
    nickname: 'Vale do Silício do Interior & Café com Leite',
    description: 'Polo universitário e tecnológico com mão de obra qualificada e aluguel moderado.',
    humorousFlavor: 'Todo estagiário aqui tem um pitch de startup pronto na mochila.',
    requiredCompanyLevel: 2,
    depositCost: 5000,
    furnitureCost: 3500,
    openingCost: 8500,
    dailyFixedCost: 420,
    baseDailyRevenue: 1150,
    suggestedFocus: 'pd_suporte',
    focusMultipliers: {
      producao: 1.0,
      vendas: 1.05,
      pd_suporte: 1.35,
    },
    moraleDecayModifier: 0.9,
    chaosGainModifier: 0.9,
    icon: '🔬',
  },
  {
    id: 'belo_horizonte_mg',
    city: 'Belo Horizonte',
    state: 'MG',
    nickname: "Hub Mineiro do 'Trem' & Relacionamento B2B",
    description: 'Excelente receptividade comercial, café passado na hora e baixa rotatividade.',
    humorousFlavor: 'Reuniões de 2 horas só para comer pão de queijo antes de falar de preço.',
    requiredCompanyLevel: 2,
    depositCost: 4800,
    furnitureCost: 3200,
    openingCost: 8000,
    dailyFixedCost: 390,
    baseDailyRevenue: 1180,
    suggestedFocus: 'vendas',
    focusMultipliers: {
      producao: 0.95,
      vendas: 1.25,
      pd_suporte: 1.0,
    },
    moraleDecayModifier: 0.7,
    chaosGainModifier: 0.85,
    icon: '🥐',
  },
  {
    id: 'curitiba_pr',
    city: 'Curitiba',
    state: 'PR',
    nickname: 'República da Planilha & Clima Cinzento',
    description: 'Operação metódica, disciplinada e com baixíssimo índice de fofoca de corredor.',
    humorousFlavor: 'Ninguém dá bom dia no elevador, mas as metas de produção fecham no centavo.',
    requiredCompanyLevel: 3,
    depositCost: 6500,
    furnitureCost: 4500,
    openingCost: 11000,
    dailyFixedCost: 520,
    baseDailyRevenue: 1450,
    suggestedFocus: 'producao',
    focusMultipliers: {
      producao: 1.3,
      vendas: 1.0,
      pd_suporte: 1.1,
    },
    moraleDecayModifier: 1.0,
    chaosGainModifier: 0.75,
    icon: '📊',
  },
  {
    id: 'recife_pe',
    city: 'Recife',
    state: 'PE',
    nickname: 'Porto Digital do Frevo & SLA Relâmpago',
    description: 'Ecossistema vibrante de inovação e suporte técnico ágil com ótimo custo-benefício.',
    humorousFlavor: 'Deploys em produção no ritmo de frevo e zero chamados atrasados.',
    requiredCompanyLevel: 3,
    depositCost: 5800,
    furnitureCost: 4000,
    openingCost: 9800,
    dailyFixedCost: 460,
    baseDailyRevenue: 1320,
    suggestedFocus: 'pd_suporte',
    focusMultipliers: {
      producao: 0.95,
      vendas: 1.1,
      pd_suporte: 1.4,
    },
    moraleDecayModifier: 0.8,
    chaosGainModifier: 0.95,
    icon: '🚀',
  },
  {
    id: 'porto_alegre_rs',
    city: 'Porto Alegre',
    state: 'RS',
    nickname: 'Centro Logístico do Chimarrão & Processos',
    description: 'Unidade robusta para produção pesada e distribuição regional consistente.',
    humorousFlavor: 'Se acabar a água quente da térmica, a produtividade cai pela metade.',
    requiredCompanyLevel: 4,
    depositCost: 7500,
    furnitureCost: 5000,
    openingCost: 12500,
    dailyFixedCost: 600,
    baseDailyRevenue: 1700,
    suggestedFocus: 'producao',
    focusMultipliers: {
      producao: 1.35,
      vendas: 1.15,
      pd_suporte: 0.95,
    },
    moraleDecayModifier: 0.95,
    chaosGainModifier: 0.9,
    icon: '🧉',
  },
  {
    id: 'rio_de_janeiro_rj',
    city: 'Rio de Janeiro',
    state: 'RJ',
    nickname: 'Escritório Vista Mar & Networking de Alto Calão',
    description: 'Maior potencial bruto de faturamento comercial, mas exige liderança firme contra o caos.',
    humorousFlavor: 'Sexta-feira após as 14h todo mundo já está em "reunião externa" no calçadão.',
    requiredCompanyLevel: 4,
    depositCost: 9500,
    furnitureCost: 6500,
    openingCost: 16000,
    dailyFixedCost: 780,
    baseDailyRevenue: 2250,
    suggestedFocus: 'vendas',
    focusMultipliers: {
      producao: 0.85,
      vendas: 1.45,
      pd_suporte: 0.95,
    },
    moraleDecayModifier: 1.1,
    chaosGainModifier: 1.15,
    icon: '🏖️',
  },
];
