import type {
  CompetitorCompany,
  ConsultingDemand,
  MarketNewsArticle,
  MarketState,
  PublicTender,
  CommercialInquiry,
  CorporateEspionageReport,
  MacroeconomicShock,
} from '@/Shared/Types';
import { MACRO_SHOCKS_CATALOG } from '@/Shared/Constants/macroShocksCatalog';

export const INITIAL_COMPETITORS: CompetitorCompany[] = [
  {
    id: 'comp-nebula',
    name: 'Nebula Tech',
    ticker: 'NEBU4',
    sector: 'Tecnologia',
    description: 'Líder em desenvolvimento de software em nuvem e inteligência artificial para o mercado corporativo.',
    valuation: 2450000,
    reputation: 88,
    stockPrice: 42.50,
    stockPriceYesterday: 41.20,
    priceHistory: [38.00, 39.50, 40.10, 41.20, 42.50],
    employeesCount: 38,
    keyEmployees: [
      { id: 'emp-neb-1', name: 'Dra. Luísa Mendonça', role: 'Chief Technology Officer (CTO)', competence: 92, avatarSeed: 101 },
      { id: 'emp-neb-2', name: 'Thiago Silveira', role: 'Lead Cloud Architect', competence: 86, avatarSeed: 102 },
      { id: 'emp-neb-3', name: 'Beatriz Ramos', role: 'Staff AI Researcher', competence: 89, avatarSeed: 103 },
    ],
    consultingDemand: {
      id: 'demand-nebula-1',
      title: 'Auditoria de Microsserviços e Cloud Security',
      description: 'Precisamos de um especialista para otimizar nossos clusters Kubernetes e validar diretrizes de segurança antes do lançamento do Q3.',
      dailyPayment: 950,
      durationDays: 4,
      minCompetence: 70,
    },
    complianceStatus: 'idonea',
    totalShares: 60000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 1450,
  },
  {
    id: 'comp-omnicorp',
    name: 'OmniCorp Varejo',
    ticker: 'OMNI3',
    sector: 'Varejo',
    description: 'Gigante nacional de e-commerce e logística de atacado com presença em todos os estados.',
    valuation: 4100000,
    reputation: 74,
    stockPrice: 18.20,
    stockPriceYesterday: 18.90,
    priceHistory: [20.10, 19.50, 19.10, 18.90, 18.20],
    employeesCount: 85,
    keyEmployees: [
      { id: 'emp-omni-1', name: 'Ricardo Fontes', role: 'Diretor Comercial & Operações', competence: 78, avatarSeed: 201 },
      { id: 'emp-omni-2', name: 'Carla Peixoto', role: 'Head de Logística & Supply Chain', competence: 82, avatarSeed: 202 },
    ],
    consultingDemand: {
      id: 'demand-omnicorp-1',
      title: 'Otimização de Roteirização de Entregas',
      description: 'Consultoria de processo para reduzir o tempo médio de despacho no centro de distribuição metropolitano.',
      dailyPayment: 700,
      durationDays: 3,
      minCompetence: 60,
    },
    complianceStatus: 'idonea',
    totalShares: 220000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 1900,
  },
  {
    id: 'comp-vortex',
    name: 'Vortex Logística',
    ticker: 'VRTX4',
    sector: 'Indústria',
    description: 'Empresa especializada em supply chain fabril, maquinário pesado e frota rodoviária automatizada.',
    valuation: 1850000,
    reputation: 80,
    stockPrice: 29.80,
    stockPriceYesterday: 28.50,
    priceHistory: [26.40, 27.20, 27.90, 28.50, 29.80],
    employeesCount: 42,
    keyEmployees: [
      { id: 'emp-vrtx-1', name: 'Marcelo Albuquerque', role: 'Gerente Geral de Engenharia', competence: 84, avatarSeed: 301 },
      { id: 'emp-vrtx-2', name: 'Amanda Sales', role: 'Especialista em Lean Manufacturing', competence: 88, avatarSeed: 302 },
    ],
    consultingDemand: {
      id: 'demand-vortex-1',
      title: 'Implementação Lean em Linha de Montagem',
      description: 'Buscamos consultor gabaritado para erradicar gargalos na esteira principal e capacitar nossos supervisores de chão de fábrica.',
      dailyPayment: 850,
      durationDays: 5,
      minCompetence: 68,
    },
    complianceStatus: 'idonea',
    totalShares: 65000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 980,
  },
  {
    id: 'comp-solaris',
    name: 'Solaris Inovação',
    ticker: 'SOLR3',
    sector: 'Consultoria',
    description: 'Boutique premium de assessoria estratégica para conselhos de administração e fundos de Venture Capital.',
    valuation: 5600000,
    reputation: 95,
    stockPrice: 55.40,
    stockPriceYesterday: 53.80,
    priceHistory: [49.50, 51.00, 52.40, 53.80, 55.40],
    employeesCount: 52,
    keyEmployees: [
      { id: 'emp-solr-1', name: 'Helena Prado', role: 'Senior Managing Partner', competence: 96, avatarSeed: 401 },
      { id: 'emp-solr-2', name: 'Eduardo Bastos', role: 'Principal Strategy Director', competence: 91, avatarSeed: 402 },
    ],
    consultingDemand: {
      id: 'demand-solaris-1',
      title: 'Due Diligence em Turnaround Corporativo',
      description: 'Assessoria de alta complexidade para reestruturação operacional e governança em cliente recém-adquirido.',
      dailyPayment: 1250,
      durationDays: 5,
      minCompetence: 80,
    },
    complianceStatus: 'idonea',
    totalShares: 100000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 2500,
  },
  {
    id: 'comp-brasilval',
    name: 'Brasil Capital',
    ticker: 'BCAP3',
    sector: 'Finanças',
    description: 'Instituição financeira e gestora de ativos focada em crédito estruturado e derivativos industriais.',
    valuation: 3200000,
    reputation: 69,
    stockPrice: 12.40,
    stockPriceYesterday: 12.80,
    priceHistory: [14.10, 13.60, 13.10, 12.80, 12.40],
    employeesCount: 60,
    keyEmployees: [
      { id: 'emp-bcap-1', name: 'Felipe Guedes', role: 'Chief Financial Officer (CFO)', competence: 83, avatarSeed: 501 },
      { id: 'emp-bcap-2', name: 'Patrícia Lima', role: 'Compliance & Risk Director', competence: 87, avatarSeed: 502 },
    ],
    consultingDemand: {
      id: 'demand-bcap-1',
      title: 'Modelagem de Risco e Prevenção de Fraudes',
      description: 'Revisão técnica das esteiras de concessão de crédito para conter inadimplência setorial.',
      dailyPayment: 780,
      durationDays: 3,
      minCompetence: 72,
    },
    complianceStatus: 'idonea',
    totalShares: 250000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 1300,
  },
  {
    id: 'comp-ecovita',
    name: 'EcoVita Renováveis',
    ticker: 'ECOV3',
    sector: 'Energia',
    description: 'Pioneira em soluções de geração distribuída fotovoltaica e sistemas de alta eficiência energética.',
    valuation: 3800000,
    reputation: 92,
    stockPrice: 34.00,
    stockPriceYesterday: 33.20,
    priceHistory: [31.00, 32.50, 33.00, 33.20, 34.00],
    employeesCount: 45,
    keyEmployees: [
      { id: 'emp-ecov-1', name: 'Marina Campos', role: 'Diretora de Operações e Eficiência', competence: 90, avatarSeed: 601 },
      { id: 'emp-ecov-2', name: 'Leandro Viana', role: 'Engenheiro Chefe de Renováveis', competence: 84, avatarSeed: 602 },
    ],
    consultingDemand: {
      id: 'demand-ecovita-1',
      title: 'Auditoria de Eficiência Energética Solar',
      description: 'Otimização de rotinas de monitoramento e auditoria em usinas fotovoltaicas distribuídas.',
      dailyPayment: 1100,
      durationDays: 4,
      minCompetence: 65,
    },
    complianceStatus: 'idonea',
    totalShares: 110000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 1650,
  },
  {
    id: 'comp-petrosombra',
    name: 'PetroSombra Combustíveis',
    ticker: 'PSOM4',
    sector: 'Energia',
    description: 'Refinadora e distribuidora de derivados com histórico conturbado de passivos fiscais e auditorias pendentes.',
    valuation: 4500000,
    reputation: 42,
    stockPrice: 15.20,
    stockPriceYesterday: 16.50,
    priceHistory: [18.00, 17.50, 16.90, 16.50, 15.20],
    employeesCount: 110,
    keyEmployees: [
      { id: 'emp-psom-1', name: 'Waldomiro Peçanha', role: 'Diretor de Relações Institucionais', competence: 75, avatarSeed: 701 },
      { id: 'emp-psom-2', name: 'Renata Frota', role: 'Supervisora de Operações Offshore', competence: 72, avatarSeed: 702 },
    ],
    consultingDemand: {
      id: 'demand-petrosombra-1',
      title: 'Gestão de Crise de Relações Públicas e Mitigação de Danos',
      description: 'Demanda urgente para conter desgaste comercial e desenhar plano de contenção de danos operacionais.',
      dailyPayment: 1850,
      durationDays: 5,
      minCompetence: 70,
    },
    complianceStatus: 'investigada',
    scandalDescription: 'Alvo de auditoria do Tribunal de Contas e agências reguladoras por irregularidades e passivos fiscais ocultos',
    riskPenaltyNotice: '⚠️ ALTO RISCO: Empresa sob auditoria de órgãos de controle! Parceria traz risco diário de perda reputacional e contestação.',
    totalShares: 300000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 2200,
  },
  {
    id: 'comp-alphaconstrutora',
    name: 'Alpha Engenharia & Obras',
    ticker: 'ALFA3',
    sector: 'Construção',
    description: 'Empreiteira tradicional em reestruturação após convocação em comissões de fiscalização e quebra de contratos.',
    valuation: 2900000,
    reputation: 35,
    stockPrice: 8.90,
    stockPriceYesterday: 9.40,
    priceHistory: [12.00, 11.10, 10.20, 9.40, 8.90],
    employeesCount: 95,
    keyEmployees: [
      { id: 'emp-alfa-1', name: 'Getúlio Prado', role: 'Sócio Fundador & Conselheiro', competence: 77, avatarSeed: 801 },
      { id: 'emp-alfa-2', name: 'Sílvia Antunes', role: 'Gerente Jurídica Contenciosa', competence: 80, avatarSeed: 802 },
    ],
    consultingDemand: {
      id: 'demand-alphaconstrutora-1',
      title: 'Reestruturação de Compliance e Governança',
      description: 'Consultoria forense e implantação emergencial de comitê de auditoria interna independente.',
      dailyPayment: 2100,
      durationDays: 5,
      minCompetence: 75,
    },
    complianceStatus: 'cancelada_publicamente',
    scandalDescription: 'Convocada pela Comissão Parlamentar de Inquérito (CPI de Contratos Públicos) por sobrepreço e atrasos crônicos em obras',
    riskPenaltyNotice: '⚠️ ALTO RISCO: Investigada por CPI e órgãos públicos! Colaboradores alocados perdem 15 de moral por desgaste institucional!',
    totalShares: 320000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 1500,
  },
  {
    id: 'comp-medipixel',
    name: 'MediPixel Saúde',
    ticker: 'MEDI3',
    sector: 'Saúde',
    description: 'Rede de clínicas inteligentes e diagnóstico médico integrada com telemedicina e prontuários digitais.',
    valuation: 5100000,
    reputation: 94,
    stockPrice: 62.30,
    stockPriceYesterday: 60.80,
    priceHistory: [55.00, 57.50, 59.00, 60.80, 62.30],
    employeesCount: 68,
    keyEmployees: [
      { id: 'emp-medi-1', name: 'Dra. Gabriela Vasconcelos', role: 'Chief Medical Officer (CMO)', competence: 94, avatarSeed: 901 },
      { id: 'emp-medi-2', name: 'Danilo Coimbra', role: 'Diretor de Transformação Digital', competence: 88, avatarSeed: 902 },
    ],
    consultingDemand: {
      id: 'demand-medipixel-1',
      title: 'Digitalização de Prontuários e Telemedicina',
      description: 'Implementação de protocolos de interoperabilidade e segurança em sistemas hospitalares em nuvem.',
      dailyPayment: 1350,
      durationDays: 4,
      minCompetence: 68,
    },
    complianceStatus: 'idonea',
    totalShares: 80000,
    takeoverStatus: 'independent',
    subsidiaryProfitDaily: 2400,
  },
];

export const INITIAL_TENDERS: PublicTender[] = [
  {
    id: 'tender-sp-1',
    city: 'Prefeitura Municipal da Capital',
    title: 'Modernização do Portal de Atendimento ao Cidadão',
    description: 'Edital de concorrência pública para sustentação e modernização de plataformas digitais de serviços municipais.',
    payoutTotal: 15000,
    dailyRevenue: 1500,
    requiredReputation: 40,
    minTeamSize: 2,
    durationDays: 10,
    daysRemaining: 10,
    penaltyForFailure: 5000,
    status: 'open',
  },
  {
    id: 'tender-campinas-1',
    city: 'Secretaria Municipal de Educação',
    title: 'Infraestrutura Digital & Conectividade Escolar',
    description: 'Edital de prestação de serviços técnicos para gestão e manutenção da rede de informática escolar do município.',
    payoutTotal: 8000,
    dailyRevenue: 1600,
    requiredReputation: 30,
    minTeamSize: 2,
    durationDays: 5,
    daysRemaining: 5,
    penaltyForFailure: 3000,
    status: 'open',
  },
  {
    id: 'tender-santos-1',
    city: 'Autarquia Portuária Metropolitana',
    title: 'Logística Portuária & Desembaraço Integrado',
    description: 'Contrato público administrativo de tecnologia para monitoramento de fluxo de cargas e controle aduaneiro.',
    payoutTotal: 30000,
    dailyRevenue: 2500,
    requiredReputation: 60,
    minTeamSize: 3,
    durationDays: 12,
    daysRemaining: 12,
    penaltyForFailure: 10000,
    status: 'open',
  },
];

export const generateCommercialInquiries = (day: number): CommercialInquiry[] => {
  const isAlt = day % 2 === 0;
  return [
    {
      id: `inquiry-d${day}-1`,
      day,
      clientName: 'Farmácias Pague Menos Pixel',
      clientType: 'empresa_privada',
      productOrService: 'Lote de Sistemas de Ponto de Venda',
      quantityRequested: 15,
      offeredPricePerUnit: 420,
      totalValue: 6300,
      isInvestigated: false,
      status: 'pending',
    },
    {
      id: `inquiry-d${day}-2`,
      day,
      clientName: 'Secretaria Municipal de Transportes',
      clientType: 'prefeitura',
      productOrService: 'Consultoria Técnica de Roteirização de Frotas',
      quantityRequested: 1,
      offeredPricePerUnit: 7400,
      totalValue: 7400,
      isInvestigated: false,
      status: 'pending',
    },
    {
      id: `inquiry-d${day}-3`,
      day,
      clientName: 'Consórcio de Obras Alpha',
      clientType: 'empresa_privada',
      productOrService: 'Auditoria Financeira Preventiva para CPI',
      quantityRequested: 1,
      offeredPricePerUnit: 9500,
      totalValue: 9500,
      isInvestigated: true,
      investigationReason: 'Notificada pela CPI de Contratos Públicos por inconsistências em medições de obras.',
      status: 'pending',
    },
    {
      id: `inquiry-d${day}-4`,
      day,
      clientName: isAlt ? 'Magazine Luiza Pixel' : 'Hospital Santa Lúcia',
      clientType: 'empresa_privada',
      productOrService: 'Módulos de Integração e Suporte Técnico',
      quantityRequested: 20,
      offeredPricePerUnit: 290,
      totalValue: 5800,
      isInvestigated: false,
      status: 'pending',
    },
  ];
};

const CONSULTING_DEMAND_TEMPLATES: Array<Omit<ConsultingDemand, 'id'>> = [
  {
    title: 'Migração de Legado para Nuvem Escalável',
    description: 'Demanda de apoio emergencial para modernização de sistemas corporativos.',
    dailyPayment: 900,
    durationDays: 4,
    minCompetence: 68,
  },
  {
    title: 'Reestruturação Comercial e Treinamento de Vendas',
    description: 'Alavancagem de metas comerciais e implementação de funil de vendas consultivo.',
    dailyPayment: 750,
    durationDays: 3,
    minCompetence: 60,
  },
  {
    title: 'Auditoria de Processos Operacionais e Compliance Contratual',
    description: 'Diagnóstico de gestão preventiva para mitigação de riscos de inadimplência.',
    dailyPayment: 820,
    durationDays: 4,
    minCompetence: 70,
  },
  {
    title: 'Automação Industrial e Gestão de Inventário',
    description: 'Otimização de rotinas de expedição com redução drástica de perdas físicas.',
    dailyPayment: 880,
    durationDays: 5,
    minCompetence: 65,
  },
  {
    title: 'Planejamento Financeiro e Otimização de Custos Fixos',
    description: 'Diagnóstico orçamentário profundo com foco em recuperação de margem EBITDA.',
    dailyPayment: 1100,
    durationDays: 4,
    minCompetence: 75,
  },
];

const NEWS_TEMPLATES: Array<{
  category: MarketNewsArticle['category'];
  sentiment: MarketNewsArticle['sentiment'];
  expectedChange: number;
  headline: (company: CompetitorCompany) => string;
  body: (company: CompetitorCompany) => string;
}> = [
  {
    category: 'earnings',
    sentiment: 'bullish',
    expectedChange: 12,
    headline: (c) => `${c.name} supera projeções do mercado e reporta alta expressiva de lucros`,
    body: (c) => `Analistas de Wall Street e Faria Lima comemoram os números operacionais de ${c.ticker}. A gestão elogiou a produtividade da equipe e o pipeline aquecido. Recomenda-se compra forte.`,
  },
  {
    category: 'earnings',
    sentiment: 'bearish',
    expectedChange: -11,
    headline: (c) => `${c.name} apresenta resultados abaixo do esperado e acende alerta de investidores`,
    body: (c) => `Altos custos operacionais e desaceleração de receitas no último trimestre derrubaram o ânimo sobre as ações de ${c.ticker}. Gestores de fundos reduziram exposição no papel.`,
  },
  {
    category: 'partnership',
    sentiment: 'bullish',
    expectedChange: 15,
    headline: (c) => `Acordo Bilionário: ${c.name} fecha contrato com multinacional e dispara no pré-mercado`,
    body: (c) => `A companhia ${c.name} (${c.ticker}) anunciou parceria estratégica com vigência plurianual, garantindo faturamento recorde. Projeções de analistas indicam valorização robusta hoje.`,
  },
  {
    category: 'rumor',
    sentiment: 'bullish',
    expectedChange: 9,
    headline: (c) => `Rumores de M&A: Fundo soberano prepara proposta para adquirir fatia em ${c.name}`,
    body: (c) => `Fontes anônimas do setor financeiro apontam negociações avançadas para injeção milionária em ${c.ticker}. O mercado opera em euforia com a possibilidade de prêmio sobre as ações.`,
  },
  {
    category: 'rumor',
    sentiment: 'bearish',
    expectedChange: -14,
    headline: (c) => `Auditoria Contábil: Auditoria externa aponta inconsistências nos balanços de ${c.name}`,
    body: (c) => `Notícias sobre divergências contábeis e riscos de inadimplência causaram forte instabilidade em torno de ${c.ticker}. Investidores antecipam realização de perdas.`,
  },
  {
    category: 'rumor',
    sentiment: 'bearish',
    expectedChange: -18,
    headline: (c) => `Crise de Liquidez: Dúvidas sobre renegociação de dívidas pesam sobre ${c.name}`,
    body: (c) => `Relatórios setoriais alertam para fragilidade de caixa e aumento de passivos de curto prazo de ${c.ticker}. Parceiros comerciais reavaliam linhas de crédito.`,
  },
  {
    category: 'partnership',
    sentiment: 'bullish',
    expectedChange: 14,
    headline: (c) => `Eficiência Máxima: ${c.name} obtém nota máxima em produtividade e qualidade operacional`,
    body: (c) => `Relatórios setoriais de referência elevaram a classificação operacional da ${c.name} (${c.ticker}), atraindo novos clientes e investidores institucionais.`,
  },
  {
    category: 'macro',
    sentiment: 'neutral',
    expectedChange: 2,
    headline: () => 'Copom mantém estabilidade de juros e mercado opera em compasso de espera',
    body: () => 'Bolsa de valores abre o dia sem viés claro. Analistas recomendam cautela e busca por empresas sólidas com boas margens operacionais.',
  },
];

export const generateDailyMarketUpdate = (
  currentState: MarketState,
  day: number
): {
  updatedCompetitors: CompetitorCompany[];
  todayNews: MarketNewsArticle[];
} => {
  const competitors = currentState.competitors && currentState.competitors.length > 0
    ? currentState.competitors
    : INITIAL_COMPETITORS;
  const articles: MarketNewsArticle[] = [];
  const updatedCompetitors: CompetitorCompany[] = [];

  const shuffled = [...competitors].sort(() => 0.5 - Math.random());
  const selectedCompanies = shuffled.slice(0, 2);

  selectedCompanies.forEach((comp, idx) => {
    const templateIdx = (day + idx) % (NEWS_TEMPLATES.length - 1);
    const template = NEWS_TEMPLATES[templateIdx];
    articles.push({
      id: `news-d${day}-${idx}`,
      day,
      headline: template.headline(comp),
      companyId: comp.id,
      companyName: comp.name,
      ticker: comp.ticker,
      category: template.category,
      sentiment: template.sentiment,
      expectedChangePercent: template.expectedChange,
      body: template.body(comp),
    });
  });

  articles.push({
    id: `news-d${day}-macro`,
    day,
    headline: 'Radar dos Negócios: Abertura do mercado e expectativas de liquidez',
    category: 'macro',
    sentiment: 'neutral',
    expectedChangePercent: 0,
    body: `Na data de hoje (${day}º dia do calendário corporativo), o volume negociado segue focado em empresas resilientes. Especialistas recomendam atenção aos dividendos e governança.`,
  });

  // Inclusão de manchete de Plantão se houver Choque Macroeconômico ativo
  const activeShock = currentState.activeMacroShock;
  if (activeShock && activeShock.daysRemaining > 0) {
    articles.unshift({
      id: `news-d${day}-shock-${activeShock.id}`,
      day,
      headline: `🚨 PLANTÃO URGENTE: ${activeShock.headline}`,
      category: 'macro',
      sentiment: activeShock.severity === 'caotica' ? 'bearish' : 'neutral',
      expectedChangePercent: activeShock.effects.sectorStockImpactPercent || -5,
      body: `${activeShock.description} ${activeShock.humorousQuote}`,
    });
  }

  competitors.forEach((comp) => {
    const matchingNews = articles.find((a) => a.companyId === comp.id);
    let deltaPct = 0;

    if (matchingNews) {
      const variance = (Math.random() * 6 - 3);
      deltaPct = matchingNews.expectedChangePercent + variance;
    } else {
      deltaPct = (Math.random() * 8 - 4);
    }

    // Impacto do Choque Macroeconômico no setor da empresa
    if (activeShock && activeShock.daysRemaining > 0) {
      const volMultiplier = activeShock.effects.stockMarketVolatility || 1.0;
      deltaPct *= volMultiplier;

      if (activeShock.sector === 'Geral' || activeShock.sector === comp.sector) {
        deltaPct += (activeShock.effects.sectorStockImpactPercent || 0);
      }
    }

    const priceYesterday = comp.stockPrice;
    let newPrice = Math.round(priceYesterday * (1 + deltaPct / 100) * 100) / 100;
    if (newPrice < 1.00) newPrice = 1.00;

    const newHistory = [...(comp.priceHistory || [priceYesterday]).slice(-5), newPrice];

    let consultingDemand = comp.consultingDemand;
    if (!consultingDemand || (day % 3 === 0 && Math.random() < 0.4)) {
      const template = CONSULTING_DEMAND_TEMPLATES[Math.floor(Math.random() * CONSULTING_DEMAND_TEMPLATES.length)];
      consultingDemand = {
        id: `demand-${comp.id}-d${day}`,
        ...template,
        dailyPayment: Math.round(template.dailyPayment * (comp.valuation > 3000000 ? 1.2 : 1.0)),
      };
    }

    updatedCompetitors.push({
      ...comp,
      stockPriceYesterday: priceYesterday,
      stockPrice: newPrice,
      priceHistory: newHistory,
      consultingDemand,
    });
  });

  return {
    updatedCompetitors,
    todayNews: articles,
  };
};

export const rollDailyMacroShock = (
  day: number,
  currentActiveShock?: MacroeconomicShock | null,
  history: string[] = []
): MacroeconomicShock | null => {
  if (currentActiveShock && currentActiveShock.daysRemaining > 0) {
    return currentActiveShock;
  }
  if (day <= 2) return null;
  const shouldTrigger = Math.random() < 0.35;
  if (!shouldTrigger) return null;

  const available = MACRO_SHOCKS_CATALOG.filter((t) => !history.slice(-3).includes(t.id));
  const pool = available.length > 0 ? available : MACRO_SHOCKS_CATALOG;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  return {
    ...chosen,
    daysRemaining: chosen.durationDays,
  };
};

export const calculateOwnershipPercentage = (sharesOwned: number, totalShares: number): number => {
  if (!totalShares || totalShares <= 0) return 0;
  return Math.min(100, Number(((sharesOwned / totalShares) * 100).toFixed(1)));
};

export type OwnershipTier = 'minority' | 'relevant' | 'influential' | 'controlling';

export const getOwnershipTier = (percentage: number): OwnershipTier => {
  if (percentage >= 50.1) return 'controlling';
  if (percentage >= 25.0) return 'influential';
  if (percentage >= 10.0) return 'relevant';
  return 'minority';
};

export const generateCorporateEspionageReport = (
  company: CompetitorCompany,
  day: number
): CorporateEspionageReport => {
  const isScandal = company.complianceStatus !== 'idonea' || company.reputation < 50;

  if (isScandal) {
    return {
      id: `espionage_${company.id}_d${day}_${Date.now()}`,
      companyId: company.id,
      companyName: company.name,
      ticker: company.ticker,
      day,
      reportType: 'insider_scandal',
      headlinePreview: `Vazamento de Documentos: Auditoria fiscal secreta identificou irregularidades em ${company.name} (${company.ticker})`,
      priceForecast: 'Queda estimada entre -15% e -28% na abertura da Gazeta dos Negócios.',
      actionAdvice: 'Venda a descoberto ou liquide suas ações antes da publicação oficial na Gazeta dos Negócios!',
      cost: Math.round(company.stockPrice * 45),
    };
  }

  return {
    id: `espionage_${company.id}_d${day}_${Date.now()}`,
    companyId: company.id,
    companyName: company.name,
    ticker: company.ticker,
    day,
    reportType: 'insider_earnings',
    headlinePreview: `Espionagem Operacional: Projeção de balanço récorde e megacontrato fechado em ${company.name} (${company.ticker})`,
    priceForecast: 'Alta estimada entre +12% e +25% na abertura da Gazeta dos Negócios.',
    actionAdvice: 'Aporte massivo em ações recomendado antes do anúncio público aos investidores!',
    cost: Math.round(company.stockPrice * 40),
  };
};

export const createInitialMarketState = (): MarketState => {
  const initialNews: MarketNewsArticle[] = [
    {
      id: 'news-d1-intro',
      day: 1,
      headline: 'Mercado de Capitais inicia o trimestre com apetite moderado por risco',
      category: 'macro',
      sentiment: 'neutral',
      expectedChangePercent: 0,
      body: 'As companhias da bolsa abrem com liquidez equilibrada. Executivos atentos à gestão de custos e contratos de prestação de serviços corporativos devem se destacar no ciclo.',
    },
    {
      id: 'news-d1-nebula',
      day: 1,
      headline: 'Nebula Tech (NEBU4) investe em datacenter próprio e anima mercado',
      companyId: 'comp-nebula',
      companyName: 'Nebula Tech',
      ticker: 'NEBU4',
      category: 'partnership',
      sentiment: 'bullish',
      expectedChangePercent: 8,
      body: 'A expansão da infraestrutura em servidores deve impulsionar os lucros da provedora de cloud nos próximos pregões.',
    },
  ];

  return {
    competitors: INITIAL_COMPETITORS,
    portfolio: {},
    activeConsulting: [],
    todayNews: initialNews,
    hasReadNewspaperToday: false,
    isNewspaperModalOpen: false,
    tenders: INITIAL_TENDERS,
    activeTenders: [],
    commercialInquiries: generateCommercialInquiries(1),
    totalTakeoverProfitsEarned: 0,
    espionageReports: [],
    activeMacroShock: null,
    macroShocksHistory: [],
    lastDayContamination: null,
  };
};
