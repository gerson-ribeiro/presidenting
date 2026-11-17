import type { DefenseArgumentOption, LawsuitClaimCategory } from '@/Shared/Types';

export interface ClaimCategoryInfo {
  id: LawsuitClaimCategory;
  title: string;
  badgeLabel: string;
  badgeColor: string;
  description: string;
  riskOfReinstatement: number; // 0 a 1
  baseSettlementRatio: number; // Sugestão base de acordo
}

export const CLAIM_CATEGORY_CATALOG: Record<LawsuitClaimCategory, ClaimCategoryInfo> = {
  reversao_justa_causa: {
    id: 'reversao_justa_causa',
    title: 'Ação Anulatória com Reversão de Justa Causa',
    badgeLabel: 'RISCO CRÍTICO',
    badgeColor: '#e11d48',
    description: 'O ex-colaborador contesta a falta grave imputada, alegando punição desproporcional, perseguição e exigindo liberação de FGTS, 40% de multa rescisória e imediata reintegração.',
    riskOfReinstatement: 0.40,
    baseSettlementRatio: 0.55,
  },
  horas_extras: {
    id: 'horas_extras',
    title: 'Cobrança de Horas Extras e Intervalo Intrajornada',
    badgeLabel: 'MODERADO',
    badgeColor: '#d97706',
    description: 'Alega trabalho habitual além das 18h sem o respectivo adicional de 50% e supressão da pausa para café na copa.',
    riskOfReinstatement: 0.0,
    baseSettlementRatio: 0.40,
  },
  assedio_moral: {
    id: 'assedio_moral',
    title: 'Indenização por Danos Morais (Ambiente Hostil / Broncas)',
    badgeLabel: 'GRAVE',
    badgeColor: '#dc2626',
    description: 'Alega cobranças vexatórias, constrangimento perante os colegas de trabalho e abalo psicológico severo.',
    riskOfReinstatement: 0.15,
    baseSettlementRatio: 0.50,
  },
  rescisao_indireta: {
    id: 'rescisao_indireta',
    title: 'Reclamatória por Rescisão Indireta (Art. 483 CLT - Falta Grave Patronal)',
    badgeLabel: 'GRAVE',
    badgeColor: '#c026d3',
    description: 'O colaborador declara a rescisão unilateral do contrato por culpa exclusiva da empresa decorrente de sobrecarga, burnout e descumprimento de obrigações legais.',
    riskOfReinstatement: 0.0,
    baseSettlementRatio: 0.60,
  },
  desvio_funcao: {
    id: 'desvio_funcao',
    title: 'Equiparação Salarial e Desvio de Função',
    badgeLabel: 'LEVE',
    badgeColor: '#2563eb',
    description: 'Afirma que exercia atribuições de cargo superior sem receber a devida remuneração e gratificação.',
    riskOfReinstatement: 0.0,
    baseSettlementRatio: 0.35,
  },
  perseguicao_satisfacao: {
    id: 'perseguicao_satisfacao',
    title: 'Demissão Discriminatória e Retaliação por Pesquisa de Clima',
    badgeLabel: 'GRAVE',
    badgeColor: '#7c3aed',
    description: 'Alega ter sido sumariamente desligado em represália a notas e comentários desfavoráveis emitidos na pesquisa interna de satisfação da empresa.',
    riskOfReinstatement: 0.50,
    baseSettlementRatio: 0.65,
  },
};

export const DEFENSE_ARGUMENTS: DefenseArgumentOption[] = [
  {
    id: 'arg_documental',
    title: '📑 Defesa Técnica, Cartões de Ponto & Histórico Disciplinar',
    description: 'Apresentar registros formais de frequência, advertências prévias e demonstrativos de holerite com comprovantes bancários.',
    riskReward: 'Equilibrada e segura: baseia-se na solidez documental e nas evidências formais da empresa.',
    winRateDelta: 0.20,
    costPenaltyMultiplier: 1.0,
  },
  {
    id: 'arg_conciliador',
    title: '🤝 Apelo à Razoabilidade & Boa-fé Patronal',
    description: 'Argumentar que a empresa sempre agiu com respeito, ressaltar dificuldades financeiras do setor e pedir moderação na fixação de eventuais valores.',
    riskReward: 'Conservadora: Juiz tende a reduzir substancialmente o valor de qualquer condenação, mas dificilmente zera a causa.',
    winRateDelta: 0.05,
    costPenaltyMultiplier: 0.65,
  },
  {
    id: 'arg_agressivo',
    title: '⚡ Contestação Contundente: Desídia & Má-Fé do Trabalhador',
    description: 'Acusar formalmente o ex-colaborador de corpo mole, má-fé processual e litigância predatória contra o empreendimento.',
    riskReward: 'Alto Risco / Alta Recompensa: Se convencer o juiz, anula tudo e o trabalhador sai sem nada. Se o juiz achar desrespeitoso, dobra a indenização!',
    winRateDelta: -0.10,
    costPenaltyMultiplier: 1.8,
  },
];
