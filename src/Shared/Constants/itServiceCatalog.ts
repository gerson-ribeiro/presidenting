import type { ITOutsourcedOption } from '@/Shared/Types';

export const IT_SERVICE_CATALOG: ITOutsourcedOption[] = [
  {
    id: 'it-bytefix',
    name: 'ByteFix Suporte Básico',
    providerName: 'ByteFix Informática & Redes',
    monthlyCost: 380,
    sla: '24 horas úteis',
    incidentReductionPct: 20,
    description: 'Suporte remoto essencial para pequenos reparos, limpeza lógica de vírus e emissão de laudos de lentidão.',
    benefits: [
      'Emissão de laudos para queixas de lentidão',
      'Conserto prioritário de PCs quebrados',
      'Preço de entrada ideal para microempresas',
    ],
    badge: '💼 Econômico',
  },
  {
    id: 'it-cybercare',
    name: 'CyberCare Pro Helpdesk',
    providerName: 'CyberCare Sistemas & Segurança',
    monthlyCost: 690,
    sla: '12 horas úteis',
    incidentReductionPct: 40,
    description: 'Manutenção preventiva periódica, auditoria de drivers e atendimento no mesmo dia para intercorrências.',
    benefits: [
      'Reduz probabilidade de quebras em 40%',
      'SLA de 12 horas no mesmo dia útil',
      'Monitoramento de integridade de hardware',
    ],
    badge: '🛡️ Mais Popular',
  },
  {
    id: 'it-titantech',
    name: 'Titan Tech Enterprise IT',
    providerName: 'Titan Soluções Corporativas',
    monthlyCost: 1250,
    sla: '4 horas',
    incidentReductionPct: 65,
    description: 'Equipe dedicada N2/N3 com substituição expressa de peças avariadas e suporte técnico avançado.',
    benefits: [
      'Reduz quebras de equipamentos em 65%',
      'SLA ultrarrápido de 4 horas',
      'Substituição de peças e periféricos inclusa',
    ],
    badge: '⚡ Alta Performance',
  },
  {
    id: 'it-omnicloud',
    name: 'OmniCloud 24/7 Managed IT',
    providerName: 'OmniCloud Platinum Global',
    monthlyCost: 2100,
    sla: '1 hora (Plantão 24/7)',
    incidentReductionPct: 85,
    description: 'Gestão completa terceirizada de parque computacional, alta disponibilidade e imunidade operacional contra paradas.',
    benefits: [
      'Reduz 85% das panes e travamentos',
      'Plantão executivo 24/7 com resposta em 1h',
      'Auditoria de segurança e blindagem de dados',
    ],
    badge: '🏆 Nível Corporativo',
  },
];
