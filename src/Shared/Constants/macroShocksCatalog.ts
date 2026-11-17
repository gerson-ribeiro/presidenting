import type { MacroeconomicShock } from '@/Shared/Types';

export type MacroShockTemplate = Omit<MacroeconomicShock, 'daysRemaining'>;

export const MACRO_SHOCKS_CATALOG: MacroShockTemplate[] = [
  {
    id: 'shock_apagao_cafe',
    title: 'Apagão da Cafeína & Confisco dos Grãos Especiais',
    headline: 'Faria Lima em Colapso: Carga de café arábica especial é extraviada e escritórios entram em desespero!',
    description: 'Sem o espresso matinal de torra média, analistas, estagiários e desenvolvedores estão cambaleando de sono nas mesas. A velocidade média de digitação caiu drasticamente no país.',
    humorousQuote: '"Um vice-presidente sênior foi flagrado mastigando pó de café solúvel vencido em 2019 na copa." — Gazeta dos Negócios',
    sector: 'Geral',
    durationDays: 3,
    severity: 'moderada',
    icon: '☕',
    effects: {
      productionMultiplier: 0.70, // -30% producao
      employeeMoraleDeltaPerDay: -6,
      dailyOverheadCost: 350, // Custo de compras desesperadas de energéticos
    },
  },
  {
    id: 'shock_beach_tennis',
    title: 'Surto Coletivo de Beach Tennis na Faria Lima',
    headline: 'Êxodo Corporativo: Diretores e clientes abandonam reuniões às 14h para jogar beach tennis no asfalto!',
    description: 'Ninguém atende chamadas ou assina propostas comerciais à tarde porque estão todos de viseira neon, munhequeira e raquete de fibra de carbono. Reuniões de negócios agora só ocorrem se houver quadra de areia.',
    humorousQuote: '"Troquei a planilha orçamentária por um smash de esquerda e nunca me senti tão alinhado espiritualmente." — Faria Limer anônimo',
    sector: 'Consultoria',
    durationDays: 2,
    severity: 'leve',
    icon: '🎾',
    effects: {
      salesDemandMultiplier: 0.65, // -35% em vendas corporativas
      sectorStockImpactPercent: -12, // Ações de consultorias caem
    },
  },
  {
    id: 'shock_capivaras_fibra',
    title: 'Capivaras Patriotas Roem Cabo Submarino de Fibra Óptica',
    headline: 'Apagão Cibernético: Bando de capivaras adota cabo transatlântico de internet como mordedor em Santos!',
    description: 'A nuvem nacional caiu e todos os sistemas corporativos voltaram a operar à base de papel carbono, disquetes de 3 polegadas e fax. Ninguém consegue dar git push nem bater ponto sem erro de timeout.',
    humorousQuote: '"Tentei anexar um PDF no e-mail corporativo e a impressora começou a tocar o Hino da República." — Diretor de TI desesperado',
    sector: 'Tecnologia',
    durationDays: 3,
    severity: 'caotica',
    icon: '🦫',
    effects: {
      productionMultiplier: 0.60,
      sectorStockImpactPercent: -22, // Queda brutal nas techs
      stockMarketVolatility: 1.8,
    },
  },
  {
    id: 'shock_greve_coxinha',
    title: 'Greve Geral dos Caminhoneiros por Coxinha Crocante',
    headline: 'Rodovias Travadas: Caminhoneiros exigem coxinha com Catupiry de verdade nos postos de parada!',
    description: 'O transporte rodoviário parou integralmente. A categoria se recusa a transportar cargas enquanto os restaurantes de estrada servirem salgados requentados com recheio de vento e massa crua.',
    humorousQuote: '"Sem Catupiry cremoso e massa crocante na beira da rodovia, não há rota para o PIB deste país!" — Comando Nacional dos Salgados',
    sector: 'Indústria',
    durationDays: 3,
    severity: 'moderada',
    icon: '🍗',
    effects: {
      rawMaterialCostMultiplier: 1.65, // Matéria-prima +65% mais cara
      salesDemandMultiplier: 0.80,
    },
  },
  {
    id: 'shock_coach_quantico',
    title: 'Epidemia de Coach Quântico & Chakras Corporativos',
    headline: 'Contágio Motivacional: CEOs contratam gurus para alinhar vibrações holísticas e transmutar custos fixos!',
    description: 'Uma onda de palestras quânticas varreu o ambiente corporativo. Em vez de entregar relatórios, equipes estão fazendo meditação transcendental na sala de reuniões e mentalizando lucros cósmicos.',
    humorousQuote: '"O nosso faturamento não caiu, ele apenas migrou provisoriamente para uma frequência etérea mais sutil." — Mentor Quântico de Alta Performance',
    sector: 'RH',
    durationDays: 2,
    severity: 'leve',
    icon: '🧘‍♂️',
    effects: {
      productionMultiplier: 0.75,
      employeeMoraleDeltaPerDay: 8, // Funcionários relaxados e felizes, mas não produzem nada
      dailyOverheadCost: 500, // Custo da palestra mística
    },
  },
  {
    id: 'shock_urubu_pix_corporativo',
    title: 'Escândalo do Urubu do Pix Institucional na B3',
    headline: 'Fiasco Financeiro: Grandes fundos caem em pirâmide que prometia quintuplicar o caixa em 15 minutos!',
    description: 'O Banco Central Pixelado interveio no mercado após descobrir que executivos renomados transferiram reservas das holdings na promessa de retorno astronômico pelo "Urubu do Pix Corporativo com CNPJ".',
    humorousQuote: '"O folheto em pixel art parecia super confiável, tinha até timbre com asa dourada de rapina." — Gestor de Fundo sob custódia judicial',
    sector: 'Finanças',
    durationDays: 3,
    severity: 'caotica',
    icon: '🦅',
    effects: {
      sectorStockImpactPercent: -25, // Ações financeiras despencam
      stockMarketVolatility: 2.2, // Pânico na bolsa
      dailyOverheadCost: 400, // Tarifas e burocracia de auditoria
    },
  },
  {
    id: 'shock_fiscalizacao_pao_queijo',
    title: 'Operação "Pão de Queijo Fantasma" da Receita',
    headline: 'Pente-Fino Tributário: Auditores com lupas gigantes exigem cupom fiscal de cada café dos últimos 8 anos!',
    description: 'A Receita Federal deflagrou blitz implacável contra pequenos custos operacionais. Qualquer compra de biscoito sem carimbo em cartório e tripla aprovação da diretoria rende notificação sob pena de multa severa.',
    humorousQuote: '"Um auditor confiscou a torradeira da copa sob suspeita de ser ativo não declarado em paraíso fiscal." — Assistente Administrativo',
    sector: 'Varejo',
    durationDays: 3,
    severity: 'moderada',
    icon: '🧀',
    effects: {
      dailyOverheadCost: 650, // Custos de compliance e certidões
      sectorStockImpactPercent: -14,
    },
  },
  {
    id: 'shock_panetone_fora_de_epoca',
    title: 'Inundação de Panetones de Frutas Cristalizadas',
    headline: 'Excesso Bizarro: Fornecedores despejam milhões de panetones de frutas nas empresas em pleno meio do ano!',
    description: 'Um bug logístico distribuiu carretas de panetones secos com uva-passa em todos os escritórios. Caixas de papelão ocupam todos os corredores, as mesas estão pegajosas e ninguém aguenta mais comer casca de laranja.',
    humorousQuote: '"Se eu encontrar mais uma uva-passa presa no meu teclado mecânico, eu peço rescisão indireta!" — Desenvolvedor Sênior enfurecido',
    sector: 'Varejo',
    durationDays: 2,
    severity: 'leve',
    icon: '🍞',
    effects: {
      employeeMoraleDeltaPerDay: -8,
      cleaningDirtMultiplier: 2.5, // Sujeira acumula muito mais rápido
      rawMaterialCostMultiplier: 0.85, // Matéria-prima até barateia um pouco
    },
  },
];
