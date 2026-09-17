import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { setActiveDialogue, setSpeed, addNotification } from '@/Core/Redux/slices/gameSlice';
import type { ActiveDialogue, DialogueChoice } from '@/Shared/Types';

export const checkProceduralDialogues = (dispatch: AppDispatch, state: RootState) => {
  const { game, employee } = state;

  if (game.activeDialogue) return;
  if (employee.employees.length === 0) return;

  // Chance de 4% a cada hora do expediente
  const roll = Math.random() * 100;
  if (roll > 4) return;

  const emp = employee.employees[Math.floor(Math.random() * employee.employees.length)];

  const traits = [
    { trait: 'competence' as const, value: emp.skills.competence },
    { trait: 'loyalty' as const, value: emp.skills.loyalty },
    { trait: 'drama' as const, value: emp.skills.drama },
    { trait: 'initiative' as const, value: emp.skills.initiative },
  ];
  traits.sort((a, b) => b.value - a.value);
  const dominant = traits[0];

  let situationText = '';
  const choices: DialogueChoice[] = [];

  switch (dominant.trait) {
    case 'competence':
      situationText = `${emp.name} entra em sua sala com planilhas analíticas: "Presidente, identifiquei gargalos severos no fluxo produtivo. Se reorganizarmos a esteira e investirmos em treinamento técnico, podemos elevar nossa produtividade em 25%."`;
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
      situationText = `${emp.name} solicita uma conversa confidencial: "Presidente, uma empresa rival me procurou com uma oferta salarial tentadora. No entanto, tenho muito respeito por sua liderança e gostaria de saber suas perspectivas para mim aqui."`;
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
      situationText = `${emp.name} bate à sua porta visivelmente irritado(a): "Presidente, o clima na copa está insuportável! Estão espalhando intrigas infundadas sobre minha conduta profissional e ninguém está trabalhando!"`;
      choices.push(
        {
          id: 'd1',
          tone: '[Diplomático]',
          text: '"Compreendo o desgaste. Vou convocar um alinhamento com toda a equipe para sanar qualquer mal-entendido."',
          consequenceSummary: '+10 Moral geral',
          effects: { moraleDelta: 10 },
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
          consequenceSummary: '-10 Moral, +10 Produtividade sob pressão',
          effects: { moraleDelta: -10, productivityDelta: 10 },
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
          consequenceSummary: '-15 Moral, -15 Iniciativa',
          effects: { moraleDelta: -15, productivityDelta: -10 },
        }
      );
      break;
  }

  const dialogue: ActiveDialogue = {
    id: `dlg-${Date.now()}`,
    employeeId: emp.id,
    employeeName: emp.name,
    employeeRole: emp.role,
    avatarSeed: emp.avatarSeed,
    triggerTrait: dominant.trait,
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
