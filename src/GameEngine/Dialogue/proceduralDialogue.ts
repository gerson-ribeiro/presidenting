import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { setActiveDialogue, setSpeed, addNotification } from '@/Core/Redux/slices/gameSlice';
import type { ActiveDialogue, DialogueChoice } from '@/Shared/Types';

export const checkProceduralDialogues = (dispatch: AppDispatch, state: RootState) => {
  const { game, employee, company } = state;

  if (game.activeDialogue) return;
  if (!employee?.employees || employee.employees.length === 0) return;

  // Somente durante o horário comercial de trabalho ativo (se dayPhase estiver configurado)
  if (game.dayPhase && game.dayPhase !== 'working') return;
  const startHour = game.workshift?.startHour ?? 8;
  const endHour = game.workshift?.endHour ?? 18;
  if (game.time && (game.time.hour < startHour || game.time.hour >= endHour)) return;

  // Chance calibrada de ~20% a cada hora para garantir 1 a 2 interações por dia
  const roll = Math.random() * 100;
  if (roll > 20) return;

  // Sorteia um colaborador ativo
  const activeEmps = employee.employees.filter((e) => e.status !== 'not_arrived');
  const pool = activeEmps.length > 0 ? activeEmps : employee.employees;
  const emp = pool[Math.floor(Math.random() * pool.length)];
  if (!emp) return;

  // Ordena os traços dominantes
  const traits = [
    { trait: 'competence' as const, value: emp.skills.competence },
    { trait: 'loyalty' as const, value: emp.skills.loyalty },
    { trait: 'drama' as const, value: emp.skills.drama },
    { trait: 'initiative' as const, value: emp.skills.initiative },
  ];
  traits.sort((a, b) => b.value - a.value);
  const dominant = traits[0];

  const workstation = company?.workstations?.find((w) => w.id === emp.workstationId);

  // Sorteio de Categoria de Evento:
  // 25% Suporte de TI / Hardware (se houver workstation)
  // 20% Contratos Comerciais & Oportunidades
  // 20% Poder Público & Relações Institucionais (Prefeituras, Fiscalização & Órgãos de Controle)
  // 20% Comédia Corporativa & Slice of Life
  // 15% Traço Psicológico Específico
  const categoryRoll = Math.random() * 100;

  let situationText = '';
  const choices: DialogueChoice[] = [];
  let triggerCategory: ActiveDialogue['triggerTrait'] = dominant.trait;

  if (categoryRoll < 25 && workstation) {
    // ----------------------------------------------------
    // CATEGORIA 1: SUPORTE DE TI & AUDITORIA TÉCNICA
    // ----------------------------------------------------
    triggerCategory = 'it_support';
    const pcName = workstation.computerModel || (workstation.computerType === 'notebook' ? 'Notebook' : 'PC');
    const osName = workstation.os || 'Linux';
    const ram = workstation.ramGb || 4;
    const isHardwareDeficient = ram <= 4 || workstation.isBroken;

    situationText = `${emp.name} entra em sua sala visivelmente inconformado(a): "Presidente, não dá mais! Esse ${pcName} com ${ram}GB de RAM e ${osName} vive travando e atrasando minhas entregas! Exijo uma máquina nova mais potente para trabalhar direito!"`;

    const tiMember = employee.employees.find((e) => e.department === 'TI' || e.delegatedRole === 'it_technician');
    const hasInternalTI = !!tiMember;
    const hasOutsourcedTI = company?.itSupportService === 'outsourced';

    if (hasInternalTI) {
      choices.push({
        id: 'it_internal',
        tone: '[Investigativo]',
        text: `"Vou acionar nosso Analista de TI (${tiMember?.name}) para auditar a máquina e emitir o laudo técnico."`,
        consequenceSummary: isHardwareDeficient
          ? '+15 Moral, +10 Lealdade (Laudo de TI interno confirma lentidão real por hardware defasado), R$ 0 Caixa'
          : '+20 Produtividade, -15 Drama (TI interno flagra jogos e vídeos em segundo plano!), R$ 0 Caixa',
        effects: isHardwareDeficient
          ? { moraleDelta: 15, loyaltyDelta: 10 }
          : { productivityDelta: 20, dramaDelta: -15 },
      });
    } else if (hasOutsourcedTI) {
      choices.push({
        id: 'it_outsourced',
        tone: '[Investigativo]',
        text: '"Vou abrir um chamado com nossa Empresa Terceirizada de Suporte de TI para averiguar o computador."',
        consequenceSummary: isHardwareDeficient
          ? '+15 Moral, +10 Lealdade (Chamado da terceirizada atesta hardware defasado e otimiza o SO), R$ 0 Caixa'
          : '+20 Produtividade, -15 Drama (Relatório da terceirizada flagra jogos e vídeos em segundo plano!), R$ 0 Caixa',
        effects: isHardwareDeficient
          ? { moraleDelta: 15, loyaltyDelta: 10 }
          : { productivityDelta: 20, dramaDelta: -15 },
      });
    } else {
      choices.push({
        id: 'it_freelance',
        tone: '[Investigativo]',
        text: '"Não temos departamento de TI nem terceirizada. Contratar visita técnica avulsa de emergência (-R$ 350)."',
        consequenceSummary: isHardwareDeficient
          ? '-R$ 350 Caixa, +10 Moral (Técnico avulso atesta lentidão por hardware defasado e limpa o sistema)'
          : '-R$ 350 Caixa, +15 Produtividade (Técnico avulso flagra jogos e vídeos em segundo plano, desinstalando-os)',
        effects: isHardwareDeficient
          ? { cashDelta: -350, moraleDelta: 10 }
          : { cashDelta: -350, productivityDelta: 15 },
      });
    }

    // Opção 2: Empático (Upgrade imediato)
    choices.push({
      id: 'pc1',
      tone: '[Empático]',
      text: '"Compreendo o problema de performance. Vou aprovar imediatamente um upgrade para uma máquina moderna."',
      consequenceSummary: '+20 Moral, +10 Lealdade, -R$ 1.200 Caixa',
      effects: { moraleDelta: 20, loyaltyDelta: 10, cashDelta: -1200 },
    });

    // Opção 3: Pragmático (Flagrar jogos e exigir foco)
    choices.push({
      id: 'pc2',
      tone: '[Pragmático]',
      text: '"Deixe-me ver o que está rodando... Mas você está com jogos e abas pessoais abertas no expediente?! Essa máquina é excelente para o trabalho. Feche tudo e volte às planilhas!"',
      consequenceSummary: '-10 Moral, +15 Produtividade, +5 Lealdade pelo pulso firme, R$ 0 Caixa',
      effects: { moraleDelta: -10, productivityDelta: 15, loyaltyDelta: 5 },
    });

    // Opção 4: Autoritário (Sem gastos)
    choices.push({
      id: 'pc3',
      tone: '[Autoritário]',
      text: '"Para digitar texto e emitir pedidos, essa configuração é mais que suficiente. Não autorizo um centavo de gasto supérfluo."',
      consequenceSummary: '-15 Moral, -10 Lealdade',
      effects: { moraleDelta: -15, loyaltyDelta: -10 },
    });
  } else if (categoryRoll < 45) {
    // ----------------------------------------------------
    // CATEGORIA 2: CONTRATOS COMERCIAIS & OPORTUNIDADES
    // ----------------------------------------------------
    triggerCategory = 'contract';
    const subContract = Math.random() > 0.5 ? 'client_discount' : 'bulk_supplier';

    if (subContract === 'client_discount') {
      const topProduct = company?.products?.[0]?.name || 'nossos produtos';
      situationText = `${emp.name} bate à porta com uma pasta de propostas: "Presidente! Um grande cliente corporativo quer assinar um contrato trimestral exclusivo de fornecimento de ${topProduct}! Porém, eles exigem 15% de desconto para fechar agora. Fechamos com margem reduzida para garantir caixa ou mantemos a tabela cheia?"`;

      choices.push(
        {
          id: 'contract_accept',
          tone: '[Pragmático]',
          text: '"Feche o contrato com os 15% de desconto! Volume alto e entrada imediata de caixa sustentam nossa operação."',
          consequenceSummary: '+R$ 4.500 Caixa, +15 Moral comercial, +10 Produtividade',
          effects: { cashDelta: 4500, moraleDelta: 15, productivityDelta: 10 },
        },
        {
          id: 'contract_counter',
          tone: '[Diplomático]',
          text: '"Apresente uma contraproposta com 5% de desconto e suporte preferencial. Defenda o valor da nossa marca!"',
          consequenceSummary: '+R$ 2.800 Caixa, +10 Lealdade, +5 Produtividade',
          effects: { cashDelta: 2800, loyaltyDelta: 10, productivityDelta: 5 },
        },
        {
          id: 'contract_reject',
          tone: '[Autoritário]',
          text: '"Nem um centavo de desconto! Nosso produto tem qualidade superior e não fazemos leilão de preços."',
          consequenceSummary: '-10 Moral de vendas, R$ 0 Caixa (Mantém posicionamento de marca premium)',
          effects: { moraleDelta: -10 },
        }
      );
    } else {
      situationText = `${emp.name} traz um relatório de compras: "Presidente, um dos nossos maiores fornecedores está liquidando um lote excedente de matérias-primas com 35% de desconto para pagamento à vista hoje. Vale a pena estocar para baratear a produção?"`;

      choices.push(
        {
          id: 'bulk_buy',
          tone: '[Pragmático]',
          text: '"Excelente oportunidade de arbitragem! Pague à vista e abasteça nosso estoque de matérias-primas."',
          consequenceSummary: '-R$ 1.200 Caixa, +20 Produtividade operacional nos próximos dias',
          effects: { cashDelta: -1200, productivityDelta: 20 },
        },
        {
          id: 'bulk_half',
          tone: '[Diplomático]',
          text: '"Compre apenas metade do lote para aproveitarmos o desconto sem comprometer a liquidez do caixa."',
          consequenceSummary: '-R$ 600 Caixa, +10 Produtividade operacional',
          effects: { cashDelta: -600, productivityDelta: 10 },
        },
        {
          id: 'bulk_decline',
          tone: '[Autoritário]',
          text: '"Recuse a oferta. Manteremos nosso capital de giro 100% líquido e sem estoques parados."',
          consequenceSummary: 'R$ 0 Caixa (Liquidez total preservada)',
          effects: { loyaltyDelta: 5 },
        }
      );
    }
  } else if (categoryRoll < 65) {
    // ----------------------------------------------------
    // CATEGORIA 3: PODER PÚBLICO, FISCALIZAÇÃO & RELAÇÕES INSTITUCIONAIS
    // ----------------------------------------------------
    triggerCategory = 'contract';
    const govIndex = Math.floor(Math.random() * 3);

    if (govIndex === 0) {
      situationText = `${emp.name} avisa com certa apreensão: "Presidente, um Fiscal da Secretaria Municipal compareceu à recepção solicitando a conferência do nosso Alvará de Funcionamento e do Auto de Vistoria dos Bombeiros. Como devemos proceder?"`;

      choices.push(
        {
          id: 'fiscal_complete',
          tone: '[Diplomático]',
          text: '"Apresente a pasta com todas as certidões e comprovantes em dia. Nossa empresa cumpre 100% das normas legais."',
          consequenceSummary: '+10 Reputação institucional, +5 Lealdade da equipe, -R$ 150 Taxa de emissão',
          effects: { cashDelta: -150, loyaltyDelta: 5 },
        },
        {
          id: 'fiscal_expedite',
          tone: '[Pragmático]',
          text: '"Acione nosso despachante credenciado para acompanhar a inspeção passo a passo e sanar qualquer detalhe imediatamente."',
          consequenceSummary: '-R$ 400 Caixa (Honorários do despachante), +15 Produtividade sem interrupção operacional',
          effects: { cashDelta: -400, productivityDelta: 15 },
        },
        {
          id: 'fiscal_delay',
          tone: '[Autoritário]',
          text: '"Informe que o setor jurídico responderá via protocolo eletrônico no prazo regulamentar. Não vamos parar a operação."',
          consequenceSummary: '-5 Reputação (Notificação administrativa de esclarecimento), R$ 0 Caixa',
          effects: { moraleDelta: -5 },
        }
      );
    } else if (govIndex === 1) {
      situationText = `${emp.name} traz um ofício timbrado: "Presidente, o Secretário Municipal de Inovação & Tecnologia enviou um convite oficial convidando nossa diretoria para uma audiência na Câmara Municipal sobre os novos editais públicos de modernização digital!"`;

      choices.push(
        {
          id: 'gov_attend',
          tone: '[Diplomático]',
          text: '"Confirmem minha presença imediatamente. Essa aproximação institucional abre portas para futuras licitações públicas."',
          consequenceSummary: '+15 Reputação, +10 Moral comercial da equipe',
          effects: { moraleDelta: 10 },
        },
        {
          id: 'gov_delegate',
          tone: '[Pragmático]',
          text: '"Envie nosso coordenador técnico para representar a empresa, assistir às apresentações e recolher as minutas dos editais."',
          consequenceSummary: '+8 Reputação, +10 Produtividade mantida no escritório',
          effects: { productivityDelta: 10 },
        },
        {
          id: 'gov_ignore',
          tone: '[Autoritário]',
          text: '"Agradeça cordialmente pelo ofício, mas justifique agenda cheia. Nosso foco operacional deve continuar 100% no cliente final."',
          consequenceSummary: 'R$ 0 Caixa, nenhum impacto institucional',
          effects: { loyaltyDelta: 5 },
        }
      );
    } else {
      situationText = `${emp.name} entra com uma notificação do Tribunal de Contas: "Presidente, recebemos um ofício padrão do Tribunal de Contas solicitando a comprovação formal de regularidade fiscal e certidões negativas de débitos (CND) para habilitação em certames públicos."`;

      choices.push(
        {
          id: 'tce_audit_pass',
          tone: '[Diplomático]',
          text: '"Emita todas as certidões negativas imediatamente no portal e envie o dossiê completo de conformidade com antecedência."',
          consequenceSummary: '+20 Reputação institucional, +10 Lealdade',
          effects: { loyaltyDelta: 10 },
        },
        {
          id: 'tce_audit_lawyer',
          tone: '[Pragmático]',
          text: '"Contrate assessoria jurídica especializada para revisar as certidões antes do envio e garantir blindagem contratual."',
          consequenceSummary: '-R$ 600 Caixa, +15 Reputação institucional',
          effects: { cashDelta: -600 },
        },
        {
          id: 'tce_audit_risk',
          tone: '[Autoritário]',
          text: '"Envie apenas o pacote básico de documentos cadastrais. Deixem exigências complementares para a fase de recurso se houver."',
          consequenceSummary: '-10 Reputação, risco de inabilitação em futuros editais',
          effects: { moraleDelta: -10 },
        }
      );
    }
  } else if (categoryRoll < 85) {
    // ----------------------------------------------------
    // CATEGORIA 4: COMÉDIA CORPORATIVA & SLICE OF LIFE
    // ----------------------------------------------------
    triggerCategory = 'corporate_slice_of_life';
    const comedyIndex = Math.floor(Math.random() * 4);

    if (comedyIndex === 0) {
      situationText = `${emp.name} entra cobrindo o nariz com um lenço: "Presidente, alguém do operacional esquentou tilápia com molho de camarão no micro-ondas da copa e o andar inteiro ficou completamente inabitável! Os clientes na recepção estão horrorizados!"`;

      choices.push(
        {
          id: 'fish_diplomatic',
          tone: '[Diplomático]',
          text: '"Comprem aromatizadores de lavanda na farmácia e emitam um comunicado bem-humorado com as regras da copa."',
          consequenceSummary: '-R$ 80 Caixa, +10 Moral geral pelo bom senso',
          effects: { cashDelta: -80, moraleDelta: 10 },
        },
        {
          id: 'fish_strict',
          tone: '[Autoritário]',
          text: '"Proíbo expressamente qualquer tipo de fruto do mar no prédio sob pena de advertência formal!"',
          consequenceSummary: '+5 Produtividade pelo choque, -5 Moral da equipe',
          effects: { productivityDelta: 5, moraleDelta: -5 },
        },
        {
          id: 'fish_empathetic',
          tone: '[Empático]',
          text: '"Liberem o setor mais afetado para 20 minutos de ar fresco na calçada enquanto o ambiente ventila."',
          consequenceSummary: '+15 Moral, pausa temporária na copa',
          effects: { moraleDelta: 15, statusOverride: 'coffee' },
        }
      );
    } else if (comedyIndex === 1) {
      situationText = `${emp.name} relata um conflito acalorado no salão: "Presidente, o setor de vendas colocou o ar-condicionado em 17°C Polo Norte, e o pessoal do financeiro está digitando de sobretudo e tremendo de frio! Já houve bate-boca sobre o controle remoto!"`;

      choices.push(
        {
          id: 'ac_diplomatic',
          tone: '[Diplomático]',
          text: '"Travem o termostato em 22°C com caixa de acrílico trancada. Fim da disputa climatológica!"',
          consequenceSummary: '+10 Moral, -15 Drama de atrito entre setores',
          effects: { moraleDelta: 10, dramaDelta: -15 },
        },
        {
          id: 'ac_cold',
          tone: '[Pragmático]',
          text: '"Quem tiver frio que traga um moletom corporativo. Sala fria mantém a equipe desperta e focada!"',
          consequenceSummary: '+10 Produtividade, -10 Moral do financeiro',
          effects: { productivityDelta: 10, moraleDelta: -10 },
        },
        {
          id: 'ac_heaters',
          tone: '[Empático]',
          text: '"Vamos providenciar aquecedores individuais portáteis para o financeiro e agradar a todos."',
          consequenceSummary: '-R$ 250 Caixa, +20 Moral geral',
          effects: { cashDelta: -250, moraleDelta: 20 },
        }
      );
    } else if (comedyIndex === 2) {
      situationText = `${emp.name} entra constrangido(a) na diretoria: "Presidente, o estagiário trouxe um bolo com vela para comemorar o aniversário hoje, guardou na geladeira e alguém devorou mais da metade antes do almoço! O rapaz está desolado na copa..."`;

      choices.push(
        {
          id: 'cake_buy',
          tone: '[Empático]',
          text: '"Isso é inadmissível. Peça uma torta gourmet na melhor confeitaria por conta da empresa para comemorarmos todos juntos!"',
          consequenceSummary: '-R$ 120 Caixa, +25 Moral da equipe, +15 Lealdade',
          effects: { cashDelta: -120, moraleDelta: 25, loyaltyDelta: 15 },
        },
        {
          id: 'cake_investigate',
          tone: '[Investigativo]',
          text: '"Puxem as imagens da câmera da copa, identifiquem o guloso e façam ele reembolsar o estagiário com juros!"',
          consequenceSummary: '+10 Produtividade, -15 Drama e fofoca',
          effects: { productivityDelta: 10, dramaDelta: -15 },
        },
        {
          id: 'cake_pragmatic',
          tone: '[Pragmático]',
          text: '"A vida corporativa é cheia de desilusões. Diga ao rapaz para focar nas planilhas que o dia dele melhora."',
          consequenceSummary: '-15 Moral, R$ 0 Caixa',
          effects: { moraleDelta: -15 },
        }
      );
    } else {
      situationText = `${emp.name} traz uma denúncia gravíssima da copa: "Presidente, acabou o café tradicional e alguém colocou chá de camomila na garrafa térmica principal sem avisar! Metade da equipe técnica tomou um susto e agora está sonolenta!"`;

      choices.push(
        {
          id: 'coffee_urgent',
          tone: '[Empático]',
          text: '"Comprem imediatamente dois pacotes do café mais forte do mercado por conta da diretoria!"',
          consequenceSummary: '-R$ 50 Caixa, +15 Moral, +10 Produtividade',
          effects: { cashDelta: -50, moraleDelta: 15, productivityDelta: 10 },
        },
        {
          id: 'coffee_label',
          tone: '[Diplomático]',
          text: '"Etiquetem as garrafas com cores distintas: preto para café e verde para chá. Ordem na copa!"',
          consequenceSummary: '+5 Moral, +5 Produtividade',
          effects: { moraleDelta: 5, productivityDelta: 5 },
        },
        {
          id: 'coffee_strict',
          tone: '[Autoritário]',
          text: '"Chega de perder tempo na copa! Voltem todos aos seus postos imediatamente."',
          consequenceSummary: '-10 Moral, +10 Produtividade sob pressão',
          effects: { moraleDelta: -10, productivityDelta: 10 },
        }
      );
    }
  } else {
    // ----------------------------------------------------
    // CATEGORIA 4: TRAÇOS PSICOLÓGICOS (COMPETÊNCIA, LEALDADE, DRAMA, INICIATIVA)
    // ----------------------------------------------------
    switch (dominant.trait) {
      case 'competence':
        situationText = `${emp.name} entra com planilhas analíticas: "Presidente, identifiquei gargalos severos no fluxo operacional. Se reorganizarmos as rotinas e investirmos em treinamento técnico, podemos elevar nossa produtividade em 25%."`;
        choices.push(
          {
            id: 'c1',
            tone: '[Pragmático]',
            text: '"Aprovado imediatamente. Eficiência técnica é o segredo da rentabilidade."',
            consequenceSummary: '+20 Produtividade, +10 Moral, -R$ 1.500 Caixa',
            effects: { productivityDelta: 20, moraleDelta: 10, cashDelta: -1500 },
          },
          {
            id: 'c2',
            tone: '[Diplomático]',
            text: '"Excelente iniciativa. Vamos implementar gradualmente sem despesas extras no momento."',
            consequenceSummary: '+10 Produtividade, +5 Lealdade',
            effects: { productivityDelta: 10, loyaltyDelta: 5 },
          },
          {
            id: 'c3',
            tone: '[Autoritário]',
            text: '"Não temos orçamento para experimentos. Foque em cumprir suas entregas operacionais."',
            consequenceSummary: '-15 Moral, -10 Lealdade',
            effects: { moraleDelta: -15, loyaltyDelta: -10 },
          }
        );
        break;

      case 'loyalty':
        situationText = `${emp.name} solicita uma conversa confidencial: "Presidente, uma empresa rival me procurou com uma proposta salarial tentadora. No entanto, tenho muito respeito por sua liderança e gostaria de saber suas perspectivas para mim aqui."`;
        choices.push(
          {
            id: 'l1',
            tone: '[Empático]',
            text: '"Você é essencial para a nossa equipe. Vou autorizar um bônus de permanência de imediato."',
            consequenceSummary: '+25 Lealdade, +15 Moral, -R$ 1.000 Caixa',
            effects: { loyaltyDelta: 25, moraleDelta: 15, cashDelta: -1000 },
          },
          {
            id: 'l2',
            tone: '[Diplomático]',
            text: '"Agradeço sua lealdade e transparência. Prometo priorizar sua promoção no próximo fechamento."',
            consequenceSummary: '+10 Lealdade, +5 Moral',
            effects: { loyaltyDelta: 10, moraleDelta: 5 },
          },
          {
            id: 'l3',
            tone: '[Autoritário]',
            text: '"Ninguém é insubstituível. Se a concorrência oferece mais, a porta da rua é a serventia da casa."',
            consequenceSummary: '-30 Lealdade, -20 Moral',
            effects: { loyaltyDelta: -30, moraleDelta: -20 },
          }
        );
        break;

      case 'drama':
        situationText = `${emp.name} bate à sua porta visivelmente irritado(a): "Presidente, o clima na copa está insuportável! Estão espalhando boatos infundados sobre minha conduta profissional e ninguém está trabalhando!"`;
        choices.push(
          {
            id: 'd1',
            tone: '[Diplomático]',
            text: '"Compreendo o desgaste. Vou convocar um alinhamento com toda a equipe para sanar qualquer mal-entendido."',
            consequenceSummary: '+10 Moral geral, -15 Drama',
            effects: { moraleDelta: 10, dramaDelta: -15 },
          },
          {
            id: 'd2',
            tone: '[Empático]',
            text: '"Tire uma pausa estendida para tomar um café e espairecer. Não permitirei hostilidades aqui."',
            consequenceSummary: '+15 Moral, Pausa na copa',
            effects: { moraleDelta: 15, statusOverride: 'coffee' },
          },
          {
            id: 'd3',
            tone: '[Autoritário]',
            text: '"Basta de fofocas no horário de expediente! Quem não se concentrar nas metas receberá advertência formal."',
            consequenceSummary: '-10 Moral, +10 Produtividade sob pressão, -10 Drama',
            effects: { moraleDelta: -10, productivityDelta: 10, dramaDelta: -10 },
          }
        );
        break;

      case 'initiative':
      default:
        situationText = `${emp.name} chega empolgado(a) com uma oportunidade: "Presidente! Tomei a iniciativa de prospectar um cliente corporativo e negociei um lote customizado com margem alta! Só preciso da sua autorização para fechar!"`;
        choices.push(
          {
            id: 'i1',
            tone: '[Pragmático]',
            text: '"Excelente espírito empreendedor! Contrato aprovado, coloque a produção para rodar!"',
            consequenceSummary: '+R$ 2.500 Caixa, +15 Moral, +10 Produtividade',
            effects: { cashDelta: 2500, moraleDelta: 15, productivityDelta: 10 },
          },
          {
            id: 'i2',
            tone: '[Diplomático]',
            text: '"Muito bom, mas precisamos avaliar a conformidade legal do contrato antes de assinar."',
            consequenceSummary: '+R$ 1.200 Caixa, +10 Lealdade',
            effects: { cashDelta: 1200, loyaltyDelta: 10 },
          },
          {
            id: 'i3',
            tone: '[Autoritário]',
            text: '"Você agiu sem alçada e violou nossa governança. Cancele o contato imediatamente."',
            consequenceSummary: '-15 Moral, -10 Produtividade',
            effects: { moraleDelta: -15, productivityDelta: -10 },
          }
        );
        break;
    }
  }

  const dialogue: ActiveDialogue = {
    id: `dlg-${Date.now()}`,
    employeeId: emp.id,
    employeeName: emp.name,
    employeeRole: emp.role,
    avatarSeed: emp.avatarSeed,
    triggerTrait: triggerCategory,
    situationText,
    choices,
  };

  dispatch(setActiveDialogue(dialogue));
  dispatch(setSpeed(0));
  dispatch(
    addNotification({
      time: { day: game.time.day, hour: game.time.hour },
      title: 'Decisão Presidencial Requisitada',
      message: `${emp.name} aguarda seu parecer executivo na sua sala.`,
      type: 'warning',
    })
  );
};
