import type { RootState } from '@/Core/Redux/store';
import type {
  Employee,
  DepartmentType,
  SatisfactionSurveyReport,
  SatisfactionSurveyResponse,
  SatisfactionCategory,
} from '@/Shared/Types';

export const getCynicalTransferDepartment = (emp: Employee): DepartmentType => {
  if (emp.dislikedDepartment && emp.dislikedDepartment !== emp.department) {
    return emp.dislikedDepartment;
  }
  const oppositeDepts: Record<DepartmentType, DepartmentType> = {
    Producao: 'TI',
    Vendas: 'Juridico',
    RH: 'Producao',
    Financeiro: 'Vendas',
    Juridico: 'Producao',
    TI: 'Vendas',
    Geral: 'Financeiro',
  };
  return oppositeDepts[emp.department] || 'Geral';
};

export const generateSatisfactionSurvey = (state: RootState): SatisfactionSurveyReport => {
  const { employee, company, game } = state;
  const currentDay = game.time.day;

  const responses: SatisfactionSurveyResponse[] = employee.employees.map((emp) => {
    let baseScore = 7;
    let category: SatisfactionCategory = 'geral';
    let feedbackText = 'Ambiente de trabalho satisfatório. A empresa oferece boa estrutura básica.';
    let suggestedImprovement = 'Mantenha o bom gerenciamento e o reconhecimento da equipe.';

    // 1. Caso crítico: Colaborador foi vítima de transferência punitiva (Castigo Cínico)
    if (emp.isPunishedTransfer) {
      const cynicalRating = Math.max(1, Math.min(2, Math.floor(Math.random() * 2) + 1));
      return {
        employeeId: emp.id,
        employeeName: emp.name,
        avatarSeed: emp.avatarSeed,
        role: emp.role,
        department: emp.department,
        rating: cynicalRating,
        category: 'chefia_toxica',
        feedbackText:
          '"Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!" - Fui humilhado(a) e transferido(a) de castigo pelo chefe! Clima totalmente tóxico e perseguição descarada.',
        suggestedImprovement:
          'Pare de perseguir o colaborador. Realoque-o para um departamento compatível e dê um voto de confiança.',
        isPunished: true,
      };
    }

    // 2. Avaliação de Mobília e Computador
    const workstation = company.workstations.find((w) => w.id === emp.workstationId);
    if (!emp.workstationId || !workstation) {
      baseScore -= 4;
      category = 'computador';
      feedbackText = 'Não tenho nem mesa de trabalho fixa para sentar no escritório! Tenho que revezar ou ficar em pé.';
      suggestedImprovement = 'Compre uma nova mesa de trabalho no Salão Operacional (R$ 800) e atribua a este colaborador.';
    } else if (workstation.isBroken) {
      baseScore -= 3;
      category = 'computador';
      feedbackText = 'Minha mesa e computador quebraram há dias e ninguém conserta! Impossível produzir desse jeito.';
      suggestedImprovement = 'Clique na mesa danificada no escritório para consertá-la por R$ 150.';
    } else if (workstation.ramGb && workstation.ramGb <= 4) {
      baseScore -= 2;
      category = 'computador';
      feedbackText = 'Computador com apenas 4GB de RAM vive engasgando e travando quando abro várias abas.';
      suggestedImprovement = 'Faça upgrade da estação de trabalho para máquinas com 8GB ou 16GB de RAM na aba de mobília.';
    }

    // 3. Avaliação de Conforto Térmico (Ar Condicionado)
    const hasAC = company.comfortUpgrades?.includes('ac_central');
    if (!hasAC && baseScore > 4) {
      baseScore -= 1;
      category = 'ar_condicionado';
      feedbackText = 'O escritório é um forno abafado no verão! Precisamos urgentemente de um Ar Condicionado Central.';
      suggestedImprovement = 'Instale o Ar Condicionado Central (R$ 2.500) na aba de Reformas & Sede do escritório.';
    }

    // 4. Avaliação de Copa e Café
    const hasGourmetCoffee = company.comfortUpgrades?.includes('gourmet_coffee');
    if (!hasGourmetCoffee && baseScore > 5) {
      baseScore -= 1;
      category = 'cafe_copa';
      feedbackText = 'O café oferecido na copa é fraco e ruim. Uma máquina de café espresso de qualidade elevaria a moral da equipe.';
      suggestedImprovement = 'Adquira a Copa Gourmet & Máquina Espresso (R$ 1.800) em Reformas & Sede.';
    }

    // 5. Avaliação de Higiene e Limpeza
    if (company.cleanlinessLevel < 40) {
      baseScore -= 2;
      category = 'limpeza';
      feedbackText = 'O escritório está em condições precárias de limpeza, com lixeiras cheias e poeira acumulada.';
      suggestedImprovement = 'Contrate uma diarista terceirizada ou encarregue um auxiliar de serviços gerais para limpar o salão.';
    }

    // 6. Avaliação de Moral e Liderança
    if (emp.morale < 35) {
      baseScore -= 2;
      category = 'chefia_toxica';
      feedbackText = 'Clima de extrema desmotivação e cobranças ríspidas sem reconhecimento do esforço individual.';
      suggestedImprovement = 'Elogie o colaborador na tela de interação, pague cafés ou evite broncas destrutivas.';
    } else if (emp.morale >= 80) {
      baseScore += 2;
    }

    // 7. Avaliação de Salário e Tempo de Empresa
    if (emp.salary <= 2000 && emp.role !== 'estagiario' && emp.skills.competence > 70) {
      baseScore -= 1;
      if (category === 'geral') {
        category = 'salario';
        feedbackText = 'Minhas entregas aumentaram muito, mas meu salário continua defasado para as responsabilidades do cargo.';
        suggestedImprovement = 'Conceda uma promoção de cargo com reajuste de 25% na tela de Gestão de Colaborador.';
      }
    }

    // Normalização final da nota (1 a 10)
    const finalRating = Math.max(1, Math.min(10, baseScore));

    if (finalRating >= 8) {
      category = 'geral';
      feedbackText = 'Excelente ambiente de trabalho! A diretoria oferece ótimas condições e respeita os colaboradores.';
      suggestedImprovement = 'Mantenha as boas práticas e celebre os resultados corporativos com o time!';
    }

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      avatarSeed: emp.avatarSeed,
      role: emp.role,
      department: emp.department,
      rating: finalRating,
      category,
      feedbackText,
      suggestedImprovement,
    };
  });

  const total = responses.length;
  const sum = responses.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = total > 0 ? Math.round((sum / total) * 10) / 10 : 7.0;

  let generalVerdict: SatisfactionSurveyReport['generalVerdict'] = 'Estável com Reclamações';
  if (averageRating >= 7.5) {
    generalVerdict = 'Excelente Clima';
  } else if (averageRating < 5.0) {
    generalVerdict = 'Clima Tóxico & Alto Risco';
  }

  return {
    id: `survey-day-${currentDay}-${Date.now()}`,
    day: currentDay,
    averageRating,
    totalResponses: total,
    responses,
    generalVerdict,
  };
};
