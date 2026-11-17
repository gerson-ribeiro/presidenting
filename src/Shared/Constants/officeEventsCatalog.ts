import type { OfficeEvent } from '@/Shared/Types';

export const OFFICE_CHAOTIC_EVENTS_CATALOG: OfficeEvent[] = [
  {
    id: 'evento_goteira',
    title: 'Chuva Torrencial & Goteira no Teto',
    category: 'infra',
    severity: 'medium',
    icon: '⛈️',
    situationDescription:
      'Uma tempestade repentina de verão atinge a região da empresa. A laje comercial começou a pingar água assustadoramente perto das estações de trabalho e computadores da equipe!',
    choices: [
      {
        id: 'opt_chamar_encanador',
        title: 'Contratar Calheiro & Troca Emergencial de Telha',
        description: 'Chamar um profissional urgente para vedar o teto e proteger todo o parque de computadores.',
        cost: 320,
        consequenceSummary: '-B$ 320 | Protege 100% dos computadores e transmite segurança (+5 Moral)',
        effects: {
          cashDelta: -320,
          moraleDelta: 5,
        },
      },
      {
        id: 'opt_balde_rezar',
        title: 'Colocar Baldes de Plástico, Panos e Torcer',
        description: 'Economizar o dinheiro de caixa e confiar na sorte com baldes de limpeza estrategicamente posicionados.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Risco de queimar 1 computador, equipe estressada (-10 Moral, -20 Limpeza)',
        effects: {
          breakRandomWorkstation: true,
          moraleDelta: -10,
          cleanlinessDelta: -20,
        },
      },
    ],
  },
  {
    id: 'evento_aniversario',
    title: 'Vaquinha do Aniversariante do Mês',
    category: 'equipe',
    severity: 'low',
    icon: '🎂',
    situationDescription:
      'Dois colaboradores entram no gabinete com um envelope pardo: é aniversário de um colega querido do time e estão recolhendo dinheiro para comprar bolo de chocolate, refrigerante e salgadinhos na copa.',
    choices: [
      {
        id: 'opt_empresa_paga_bolo',
        title: 'A Empresa Paga o Bolo Completo e Salgadinhos',
        description: 'Assumir a despesa corporativa da confraternização na copa, valorizando o clima organizacional.',
        cost: 260,
        consequenceSummary: '-B$ 260 | A equipe comemora com entusiasmo (+25 Moral, -15 Drama)',
        effects: {
          cashDelta: -260,
          moraleDelta: 25,
          dramaDelta: -15,
        },
      },
      {
        id: 'opt_proibir_vaquinha',
        title: 'Vetar Festas e Vaquinhas em Horário de Expediente',
        description: 'Reforçar com firmeza que a empresa é lugar de foco estrito em produtividade comercial.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Clima pesado e fofocas no corredor (-20 Moral, +30 Drama)',
        effects: {
          moraleDelta: -20,
          dramaDelta: 30,
        },
      },
    ],
  },
  {
    id: 'evento_ar_condicionado',
    title: 'A Grande Guerra do Ar-Condicionado',
    category: 'cotidiano',
    severity: 'low',
    icon: '❄️',
    situationDescription:
      'Uma discussão fervorosa eclodiu no salão operacional: o time de produção exige 17°C com vento polar na cara, enquanto os consultores de vendas estão digitando de casaco pesado e tremendo de frio.',
    choices: [
      {
        id: 'opt_travar_22',
        title: 'Decisão Salomônica do Presidente: Travar em 22°C',
        description: 'Impor um meio-termo equilibrado e razoável. Nem Polo Norte, nem Saara.',
        cost: 0,
        consequenceSummary: 'Sem custo | Nenhuma penalidade. Acordo justo que encerra o conflito sem desgaste.',
        effects: {},
      },
      {
        id: 'opt_polo_norte',
        title: 'Deixar no Polo Norte a 17°C (Foco nas Máquinas)',
        description: 'Dar prioridade ao resfriamento dos gabinetes dos computadores para evitar superaquecimento.',
        cost: 0,
        consequenceSummary: 'Sem custo | PCs operam com alta velocidade (+10 Foco), mas os friorentos sofrem (-20 Energia)',
        effects: {
          productivityDelta: 10,
          energyDelta: -20,
        },
      },
      {
        id: 'opt_desligar_ar',
        title: 'Desligar o Aparelho para Economizar Energia',
        description: 'Cortar o uso de climatização no dia e mandar abrir as janelas.',
        cost: 0,
        consequenceSummary: 'Sem custo | Sala abafada e calor desagradável (-15 Produtividade, -10 Moral)',
        effects: {
          productivityDelta: -15,
          moraleDelta: -10,
        },
      },
    ],
  },
  {
    id: 'evento_fiscalizacao_ergonomia',
    title: 'Fiscalização Surpresa de Normas & Ergonomia',
    category: 'fiscalizacao',
    severity: 'high',
    icon: '🕵️',
    situationDescription:
      'Um agente de auditoria de normas trabalhistas e segurança predial surge na recepção sem aviso prévio para checar a saúde postural, iluminação e condições ergonômicas do escritório.',
    choices: [
      {
        id: 'opt_apresentar_laudos',
        title: 'Apresentar Laudos Oficiais & Pagar Taxa de Vistoria',
        description: 'Receber a autoridade com respeito, exibir comprovantes regulares e recolher o emolumento técnico oficial.',
        cost: 550,
        consequenceSummary: '-B$ 550 | Empresa aprovada com louvor na vistoria regulatória (+15 Reputação Corporativa)',
        effects: {
          cashDelta: -550,
          reputationDelta: 15,
        },
      },
      {
        id: 'opt_despistar_auditor',
        title: 'Avisar que a Diretoria está em Viagem e Tentar Despistar',
        description: 'Pedir para a secretária alegar ausência dos responsáveis e tentar empurrar a vistoria para outro mês.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | 50% de chance de escapar ou autuação pesada (-B$ 1.800 de multa e -15 Reputação)',
        effects: {
          cashDelta: -1800,
          reputationDelta: -15,
        },
      },
    ],
  },
  {
    id: 'evento_queda_energia',
    title: 'Apagão no Quarteirão & Servidores em Risco',
    category: 'infra',
    severity: 'high',
    icon: '⚡',
    situationDescription:
      'Um transformador na rua explodiu e cortou a energia do quarteirão inteiro. A iluminação de emergência acendeu e os nobreaks dos servidores estão apitando com menos de 15 minutos de autonomia.',
    choices: [
      {
        id: 'opt_alugar_gerador',
        title: 'Contratar Gerador a Diesel de Emergência',
        description: 'Solicitar instalação imediata de gerador elétrico móvel para garantir a operação e as vendas do dia.',
        cost: 720,
        consequenceSummary: '-B$ 720 | Trabalho segue ininterrupto, computadores salvos e imagem de solidez (+10 Reputação)',
        effects: {
          cashDelta: -720,
          reputationDelta: 10,
        },
      },
      {
        id: 'opt_dispensar_equipe',
        title: 'Dispensar a Equipe Mais Cedo pelo Resto do Dia',
        description: 'Salvar arquivos com calma, desligar as máquinas e liberar os colaboradores para ir para casa.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Equipe radiante com folga inesperada (+20 Moral), mas encerra o expediente mais cedo',
        effects: {
          abortWorkshift: true,
          moraleDelta: 20,
        },
      },
    ],
  },
  {
    id: 'evento_maquina_cafe',
    title: 'Panela de Pressão: A Cafeteira da Copa Pifou',
    category: 'cotidiano',
    severity: 'medium',
    icon: '☕',
    situationDescription:
      'A máquina de espresso da copa começou a chiar fumaça e vazou água preta na bancada. O abastecimento de cafeína do escritório está suspenso e o desespero começa a tomar conta dos colaboradores.',
    choices: [
      {
        id: 'opt_chamar_tecnico_cafe',
        title: 'Chamar Técnico Especializado com Troca de Bomba',
        description: 'Resolver o problema em regime de urgência para restabelecer o café expresso sagrado da empresa.',
        cost: 190,
        consequenceSummary: '-B$ 190 | Café expresso restaurado! Energia e moral recarregados (+15 Energia, +10 Moral)',
        effects: {
          cashDelta: -190,
          energyDelta: 15,
          moraleDelta: 10,
        },
      },
      {
        id: 'opt_cafe_luxo',
        title: 'Avisar que Café é Privilégio: Bebam Água da Torneira',
        description: 'Avisar que o orçamento não cobre mimos e que a empresa oferece água filtrada de graça.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Equipe sonolenta, bocejando pelos cantos e desmotivada (-25 Energia, -15 Moral)',
        effects: {
          energyDelta: -25,
          moraleDelta: -15,
        },
      },
    ],
  },
  {
    id: 'evento_pombo_reuniao',
    title: 'Invasão de Pombo na Sala de Reuniões',
    category: 'cotidiano',
    severity: 'low',
    icon: '🐦',
    situationDescription:
      'Uma janela basculante deixada aberta permitiu que um pombo da praça entrasse voando no escritório. Ele pousou em cima da tela de projeção e está encarando a equipe com curiosidade.',
    choices: [
      {
        id: 'opt_resgate_pombo',
        title: 'Contratar Serviço de Resgate e Higienização Urbana',
        description: 'Contratar remoção cuidadosa da ave e higienização com álcool de toda a mesa de reuniões.',
        cost: 180,
        consequenceSummary: '-B$ 180 | Pombo devolvido à natureza e sala impecavelmente limpa (+15 Limpeza)',
        effects: {
          cashDelta: -180,
          cleanlinessDelta: 15,
        },
      },
      {
        id: 'opt_estagiario_pombo',
        title: 'Entregar uma Caixa de Papelão para o Estagiário',
        description: 'Designar a captura do intruso como uma "missão de desenvolvimento de liderança sob pressão".',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | A perseguição vira um show de comédia (+15 Moral da equipe, -15 Limpeza)',
        effects: {
          moraleDelta: 15,
          cleanlinessDelta: -15,
        },
      },
    ],
  },
  {
    id: 'evento_cheiro_geladeira',
    title: 'O Mistério do Pote Sem Nome na Geladeira',
    category: 'cotidiano',
    severity: 'low',
    icon: '👃',
    situationDescription:
      'Um aroma radioativo e intimidador está emanando da geladeira corporativa há 3 dias. Ninguém assume a paternidade de um pote de vidro com substância esverdeada no fundo da prateleira.',
    choices: [
      {
        id: 'opt_limpeza_expurgo',
        title: 'Decretar Faxina Geral Imediata e Descartar Tudo sem Nome',
        description: 'Organizar uma varredura geral na copa e jogar fora qualquer item suspeito sem identificação.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Copa limpa e cheirosa novamente (+20 Limpeza, +5 Moral)',
        effects: {
          cleanlinessDelta: 20,
          moraleDelta: 5,
        },
      },
      {
        id: 'opt_empresa_higienizacao',
        title: 'Contratar Higienização Profissional com Ozônio',
        description: 'Contratar empresa terceirizada para esterilização profunda da geladeira e micro-ondas da copa.',
        cost: 140,
        consequenceSummary: '-B$ 140 | Copa sanitizada com padrão de laboratório (+35 Limpeza)',
        effects: {
          cashDelta: -140,
          cleanlinessDelta: 35,
        },
      },
    ],
  },
  {
    id: 'evento_acidente_teclado',
    title: 'Café com Açúcar no Teclado Mecânico',
    category: 'operacao',
    severity: 'medium',
    icon: '⌨️',
    situationDescription:
      'Em um gesto estabanado ao atender um cliente pelo telefone, 200ml de café bem doce foram entornados diretamente no teclado de uma das estações mais produtivas do escritório.',
    choices: [
      {
        id: 'opt_teclado_novo',
        title: 'Repor Imediatamente com Teclado Novo do Almoxarifado',
        description: 'Fornecer um periférico novo da reserva técnica para que o trabalho continue no ritmo ideal.',
        cost: 120,
        consequenceSummary: '-B$ 120 | Produtividade 100% mantida e colaboração valorizada (+5 Lealdade)',
        effects: {
          cashDelta: -120,
          moraleDelta: 5,
        },
      },
      {
        id: 'opt_secar_secador',
        title: 'Mandar Secar com Secador de Cabelo e se Virar',
        description: 'Economizar e exigir que o colaborador limpe e use as teclas mesmo que fiquem grudentas.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Teclas travando e lentidão na digitação (-15 Produtividade)',
        effects: {
          productivityDelta: -15,
        },
      },
    ],
  },
  {
    id: 'evento_elevador_parado',
    title: 'O Elevador Comercial Entrou em Manutenção',
    category: 'infra',
    severity: 'medium',
    icon: '🏢',
    situationDescription:
      'O condomínio comercial desligou o elevador principal para troca de cabos de aço. A equipe precisa subir 4 lances de escada para chegar ao escritório e a cada ida ao banheiro.',
    choices: [
      {
        id: 'opt_pausas_energetico',
        title: 'Comprar Caixa de Energéticos e Flexibilizar Pausas',
        description: 'Apoiar o esforço físico da equipe com energéticos gelados e empatia executiva.',
        cost: 150,
        consequenceSummary: '-B$ 150 | Equipe se sente acolhida e valorizada pelo Presidente (+15 Moral, +10 Energia)',
        effects: {
          cashDelta: -150,
          moraleDelta: 15,
          energyDelta: 10,
        },
      },
      {
        id: 'opt_exercicio_gratis',
        title: 'Discursar que "Subir Escada é Cardio Grátis"',
        description: 'Cobrar pontualidade rígida e argumentar que a caminhada melhora a circulação sanguínea.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Colaboradores cansados e resmungando nas escadas (-25 Energia, +20 Drama)',
        effects: {
          energyDelta: -25,
          dramaDelta: 20,
        },
      },
    ],
  },
];

export const OFFICE_SOCIAL_EVENTS_CATALOG: OfficeEvent[] = [
  {
    id: 'evento_conflito_cafeteira',
    title: 'Guerra Fria na Cafeteira da Copa',
    category: 'equipe',
    severity: 'low',
    icon: '☕',
    situationDescription:
      'Dois colaboradores discutiram acaloradamente sobre quem deixou a jarra de café vazia na copa sem passar uma nova.',
    choices: [
      {
        id: 'opt_mediar_cafe',
        title: 'Mediar com Café Especial da Casa',
        description: 'Chamar os dois para conversar e bancar cápsulas gourmet para selar a paz.',
        cost: 120,
        consequenceSummary: '-B$ 120 | Clima suavizado e aumento na afinidade da dupla.',
        effects: {
          cashDelta: -120,
          relationshipScoreDelta: 15,
          targetEmployeeMoraleDelta: 8,
        },
      },
      {
        id: 'opt_favorecer_um',
        title: 'Dar Razão ao Primeiro que Chegou na Sala',
        description: 'Tomar partido rapidamente para encerrar a discussão sem gastar nada.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Afinidade despenca e gera ressentimento na copa.',
        effects: {
          relationshipScoreDelta: -20,
          targetEmployeeMoraleDelta: -10,
          targetEmployeeDramaDelta: 12,
        },
      },
      {
        id: 'opt_omitir_cafe',
        title: 'Fingir que Não Viu e Fechar a Porta',
        description: 'Deixar que resolvam sozinhos como adultos corporativos.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Tensão silenciosa continua entre os dois.',
        effects: {
          relationshipScoreDelta: -8,
          targetEmployeeProductivityDelta: -5,
        },
      },
    ],
  },
  {
    id: 'evento_almoco_desaparecido',
    title: 'O Mistério da Marmita Desaparecida',
    category: 'cotidiano',
    severity: 'medium',
    icon: '🍱',
    situationDescription:
      'Uma marmita com nome etiquetado sumiu da geladeira da copa e as suspeitas recaíram sobre um colega do mesmo turno.',
    choices: [
      {
        id: 'opt_ressarcir_almoco',
        title: 'Pagar Vale-Refeição Extra e Apaziguar',
        description: 'Bancando o almoço da vítima você evita um escândalo no Slack da firma.',
        cost: 90,
        consequenceSummary: '-B$ 90 | Evita rivalidade e recupera a moral dos envolvidos.',
        effects: {
          cashDelta: -90,
          relationshipScoreDelta: 10,
          targetEmployeeMoraleDelta: 6,
        },
      },
      {
        id: 'opt_inquerito_geladeira',
        title: 'Abrir Inquérito na Copa com Câmera Falsa',
        description: 'Exigir explicações públicas na frente da geladeira para dar exemplo.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Constrangimento severo e rivalidade imediata.',
        effects: {
          relationshipScoreDelta: -25,
          relationshipKind: 'rival',
          targetEmployeeDramaDelta: 15,
        },
      },
      {
        id: 'opt_ignorar_marmita',
        title: 'Dizer que "Faz Parte da Cultura Startup"',
        description: 'Minimizar o sumiço da comida e pedir foco nas metas do dia.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Desconfiança mútua e queda leve de energia.',
        effects: {
          relationshipScoreDelta: -10,
          targetEmployeeEnergyDelta: -5,
        },
      },
    ],
  },
  {
    id: 'evento_fofoca_promocao',
    title: 'Sussurros Sobre Promoção & Favoritismo',
    category: 'equipe',
    severity: 'medium',
    icon: '💬',
    situationDescription:
      'Um boato de corredor sobre quem será o próximo promovido colocou dois colaboradores em rota de colisão ou aliança inesperada.',
    choices: [
      {
        id: 'opt_transparencia_carreira',
        title: 'Alinhar Critérios Claros com Ambos',
        description: 'Explicar metas objetivas de crescimento e incentivar colaboração.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Fortalece confiança e reduz fofocas.',
        effects: {
          relationshipScoreDelta: 14,
          targetEmployeeMoraleDelta: 5,
          targetEmployeeDramaDelta: -10,
        },
      },
      {
        id: 'opt_alimentar_competicao',
        title: 'Incentivar Competição Direta pelo Cargo',
        description: 'Dizer que apenas o melhor sobreviverá ao trimestre.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Produtividade sobe, mas cria rivalidade e drama.',
        effects: {
          relationshipScoreDelta: -18,
          targetEmployeeProductivityDelta: 10,
          targetEmployeeDramaDelta: 15,
        },
      },
      {
        id: 'opt_desconversar_boato',
        title: 'Desconversar e Mudar de Assunto',
        description: 'Não confirmar nem negar nada para manter o suspense.',
        cost: 0,
        consequenceSummary: 'Custo B$ 0 | Boato continua circulando em voz baixa.',
        effects: {
          relationshipScoreDelta: -5,
          targetEmployeeDramaDelta: 8,
        },
      },
    ],
  },
];
