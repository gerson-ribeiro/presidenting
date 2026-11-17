import type { PresidentSkill } from '@/Shared/Types';

export const PRESIDENT_SKILLS_CATALOG: PresidentSkill[] = [
  // TIER 1: 1 Ponto
  {
    id: 'skill_bronca_sem_culpa',
    name: 'Bronca Pedagógica (Xingamento Coach)',
    description: 'Permite xingar e dar puxão de orelha no colaborador para interromper drama, fofoca ou lentidão SEM penalidade de perda de moral.',
    costPoints: 1,
    tier: 1,
    icon: '🗣️',
    effectSummary: 'Reclamar / xingar interrompe enrolação sem reduzir moral (Moral: 0, Drama: -20, Foco: +10)',
  },
  {
    id: 'skill_cafe_turbinado',
    name: 'Espresso Italiano Sagrado',
    description: 'O Presidente instala grãos especiais na copa e institui pausas revigorantes.',
    costPoints: 1,
    tier: 1,
    icon: '☕',
    effectSummary: '+50% na recuperação de energia dos colaboradores nas pausas para café',
  },

  // TIER 2: 2 Pontos
  {
    id: 'skill_intuicao_gestor',
    name: 'Intuição de Gestor (Previsão de Consequências)',
    description: 'Faro refinado para negócios que permite antecipar exatamente os impactos numéricos de cada escolha narrativa.',
    costPoints: 2,
    tier: 2,
    icon: '🔮',
    effectSummary: 'Revela previamente os efeitos e impactos exatos (+Moral, -Caixa) nas opções de eventos e diálogos',
  },
  {
    id: 'skill_negociacao_insumos',
    name: 'Choro de Comprador',
    description: 'Pressão impiedosa sobre fornecedores para conseguir descontos agressivos na matéria-prima.',
    costPoints: 2,
    tier: 2,
    icon: '📉',
    effectSummary: '-15% no custo unitário de todos os lotes de matérias-primas e insumos',
  },
  {
    id: 'skill_oratoria_vendas',
    name: 'Lábia Comercial de Tubarão',
    description: 'Técnicas avançadas de persuasão e fechamento passadas para o departamento comercial da empresa.',
    costPoints: 2,
    tier: 2,
    icon: '🦈',
    effectSummary: '+20% de eficiência e volume em todas as vendas comerciais de produtos',
  },

  // TIER 3: 3 Pontos
  {
    id: 'skill_contabilidade_esperta',
    name: 'Elisão Fiscal Legal',
    description: 'Planejamento tributário sofisticado dentro dos limites da legislação fiscal brasileira.',
    costPoints: 3,
    tier: 3,
    icon: '📊',
    effectSummary: '-2% na alíquota diária de tributos federais recolhidos sobre o faturamento',
  },
  {
    id: 'skill_lideranca_exemplar',
    name: 'Presença Inspiradora',
    description: 'A simples presença do Presidente na diretoria inspira resiliência física e mental nos trabalhadores.',
    costPoints: 3,
    tier: 3,
    icon: '👑',
    effectSummary: 'Colaboradores perdem 30% menos energia durante as horas ativas de trabalho',
  },
];
