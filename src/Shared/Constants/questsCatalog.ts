import type { Quest } from '@/Shared/Types';

export const INITIAL_MILESTONE_QUESTS: Quest[] = [
  {
    id: 'ms_preco_produto',
    title: 'Precificação Estratégica',
    description: 'Ajuste a margem de lucro e o preço de venda de ao menos 1 produto no Catálogo de Produtos.',
    type: 'milestone',
    category: 'onboarding',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 60,
  },
  {
    id: 'ms_primeiro_clt',
    title: 'Contratação Modelo CLT',
    description: 'Contrate seu primeiro colaborador formal CLT e certifique-se de que ele tem uma mesa montada.',
    type: 'milestone',
    category: 'equipe',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 80,
  },
  {
    id: 'ms_fechar_expediente',
    title: 'Primeiro Fechamento de Caixa',
    description: 'Complete um dia útil completo de trabalho (das 09h às 18h) e encerre o expediente.',
    type: 'milestone',
    category: 'onboarding',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 100,
  },
  {
    id: 'ms_primeira_venda',
    title: 'Primeira Venda Realizada',
    description: 'Realize vendas comerciais no mercado através dos canais de venda da sua empresa.',
    type: 'milestone',
    category: 'vendas',
    targetCount: 5,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 120,
  },
  {
    id: 'ms_campanha_marketing',
    title: 'Voz ao Mercado',
    description: 'Lance sua primeira campanha publicitária de marketing para impulsionar a demanda.',
    type: 'milestone',
    category: 'marketing',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 90,
  },
  {
    id: 'ms_primeiro_luxo',
    title: 'Gosto do Sucesso',
    description: 'Compre seu primeiro item de patrimônio pessoal com o dinheiro acumulado do seu Pró-Labore.',
    type: 'milestone',
    category: 'onboarding',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 110,
  },
  {
    id: 'ms_licitacao_concluida',
    title: 'Contrato B2B ou Licitação',
    description: 'Dispute e ganhe um edital público municipal de prestação de serviços ou feche consultoria externa.',
    type: 'milestone',
    category: 'vendas',
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
    claimed: false,
    xpReward: 150,
  },
];

/**
 * Gera missões diárias vinculadas ao calendário do mundo real (YYYY-MM-DD).
 * Permite ao jogador cumprir objetivos a cada dia real que ele joga e acumular XP.
 */
export const generateDailyQuestsForRealDate = (realDateStr: string): Quest[] => {
  return [
    {
      id: `daily_sales_${realDateStr}`,
      title: 'Meta de Faturamento Diário',
      description: 'Venda ao menos 10 unidades de produtos industriais durante os expedientes jogados hoje.',
      type: 'daily_real',
      category: 'vendas',
      targetCount: 10,
      currentCount: 0,
      isCompleted: false,
      claimed: false,
      xpReward: 120,
      realDate: realDateStr,
    },
    {
      id: `daily_feedback_${realDateStr}`,
      title: 'Gestão Humanizada & Feedback',
      description: 'Interaja e dê diretrizes ou feedbacks (elogio, café ou bronca) a pelo menos 2 colaboradores.',
      type: 'daily_real',
      category: 'equipe',
      targetCount: 2,
      currentCount: 0,
      isCompleted: false,
      claimed: false,
      xpReward: 90,
      realDate: realDateStr,
    },
    {
      id: `daily_maintenance_${realDateStr}`,
      title: 'Parque Tecnológico 100%',
      description: 'Mantenha todas as mesas de trabalho em operação sem computadores quebrados ao final do dia.',
      type: 'daily_real',
      category: 'infra',
      targetCount: 1,
      currentCount: 0,
      isCompleted: false,
      claimed: false,
      xpReward: 110,
      realDate: realDateStr,
    },
  ];
};

export const getTodayRealDateString = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};
