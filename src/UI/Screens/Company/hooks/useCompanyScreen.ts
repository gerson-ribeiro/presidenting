import { useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/Core/Hooks/useRedux';
import {
  setSpeed,
  setActiveTab,
  setSelectedEmployeeId,
  addNotification,
  setWorkshift,
  setUrgentAlert,
  setActiveDialogue,
  startDay,
  endDay,
  advanceToNextDay,
  setScreenMode,
} from '@/Core/Redux/slices/gameSlice';
import {
  buyWorkstation,
  repairWorkstation,
  assignWorkstation,
  produceStock,
  assignDepartmentLeader,
  toggleDelegationDirective,
  rentAdditionalUnit,
  setCleaningService,
  installComfortUpgrade,
  relocateOffice,
} from '@/Core/Redux/slices/companySlice';
import {
  addExpense,
  addRevenue,
  payLoanInstallment,
  setMonthlyRent,
  resetDailyCounters,
} from '@/Core/Redux/slices/financeSlice';
import {
  hireEmployee,
  fireEmployee,
  promoteEmployee,
  assignLawyerToLawsuit,
  resolveLawsuit,
  updateEmployeeMorale,
  updateEmployeeStatus,
  triggerEmployeeArrivals,
  resetEmployeesForPlanningPhase,
  setEmployeeDailyTask,
  transferEmployeeDepartment,
  giveEmployeeFeedback,
} from '@/Core/Redux/slices/employeeSlice';
import { useGameLoop } from '@/GameEngine/Loop/gameLoop';
import type {
  GameSpeed,
  WorkshiftSettings,
  DialogueChoice,
  DepartmentType,
  DelegationDirective,
  DayRecapData,
  OfficeBuildingOption,
  OfficeComfortUpgradeId,
  Employee,
  EmployeeDailyTask,
} from '@/Shared/Types';
import {
  COMFORT_UPGRADES,
  RELOCATION_FREIGHT_COST,
} from '@/Shared/Constants/officeCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import confetti from 'canvas-confetti';

export const useCompanyScreen = () => {
  const dispatch = useAppDispatch();
  const game = useAppSelector((state) => state.game);
  const company = useAppSelector((state) => state.company);
  const finance = useAppSelector((state) => state.finance);
  const employee = useAppSelector((state) => state.employee);

  // Ativa o loop do jogo
  useGameLoop();

  const handleSetSpeed = useCallback((newSpeed: GameSpeed) => {
    dispatch(setSpeed(newSpeed));
  }, [dispatch]);

  const handleSelectTab = useCallback((tab: typeof game.activeTab) => {
    dispatch(setActiveTab(tab));
  }, [dispatch]);

  const handleUpdateWorkshift = useCallback((workshift: WorkshiftSettings) => {
    dispatch(setWorkshift(workshift));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Horário de Expediente Atualizado',
        message: `Novo horário de expediente: das ${workshift.startHour}:00 às ${workshift.endHour}:00.`,
        type: 'info',
      })
    );
  }, [dispatch, game.time]);

  const [isRenovationModalOpen, setIsRenovationModalOpen] = useState<boolean>(false);

  const handleOpenRenovations = useCallback(() => {
    setIsRenovationModalOpen(true);
  }, []);

  const handleCloseRenovations = useCallback(() => {
    setIsRenovationModalOpen(false);
  }, []);

  // Modal de Interação com Colaborador
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState<boolean>(false);
  const [selectedEmployeeForModalId, setSelectedEmployeeForModalId] = useState<string | null>(null);

  const selectedEmployeeForModal = selectedEmployeeForModalId
    ? employee.employees.find((e) => e.id === selectedEmployeeForModalId) || null
    : null;

  const handleOpenEmployeeModal = useCallback((emp: Employee) => {
    setSelectedEmployeeForModalId(emp.id);
    setIsEmployeeModalOpen(true);
  }, []);

  const handleCloseEmployeeModal = useCallback(() => {
    setIsEmployeeModalOpen(false);
    setSelectedEmployeeForModalId(null);
  }, []);

  const handleSetEmployeeDailyTask = useCallback(
    (employeeId: string, task: EmployeeDailyTask) => {
      dispatch(setEmployeeDailyTask({ employeeId, task }));
      const taskLabels: Record<EmployeeDailyTask, string> = {
        normal: 'Atividades Padrão',
        focus_productivity: 'Foco em Produção',
        focus_sales: 'Foco em Vendas',
        wellness_rest: 'Descompressão na Copa',
        training: 'Capacitação & Treinamento',
        cleaning: 'Auxílio na Limpeza',
      };
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Diretriz Diária Atualizada',
          message: `Colaborador orientado para: ${taskLabels[task]}.`,
          type: 'info',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleTransferDepartment = useCallback(
    (employeeId: string, department: DepartmentType) => {
      dispatch(transferEmployeeDepartment({ employeeId, department }));
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Lotação Alterada',
          message: `Colaborador transferido para o setor de ${department}.`,
          type: 'info',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleGiveFeedback = useCallback(
    (employeeId: string, type: 'praise' | 'reprimand' | 'coffee') => {
      dispatch(giveEmployeeFeedback({ employeeId, type }));
      const feedbackDetails = {
        praise: { title: 'Elogio Presidencial', msg: 'Colaborador elogiado! Moral e lealdade aumentaram.' },
        reprimand: { title: 'Puxão de Orelha', msg: 'Advertência aplicada! Colaborador interrompeu distrações e voltou ao trabalho.' },
        coffee: { title: 'Café Oferecido', msg: 'Café expresso oferecido pelo Presidente. Energia e moral revigorados!' },
      };
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: feedbackDetails[type].title,
          message: feedbackDetails[type].msg,
          type: type === 'reprimand' ? 'warning' : 'success',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleBuyDesk = useCallback(() => {
    const currentMax = company.currentOfficeMaxDesks || company.officeBuilding?.maxDesks || 6;
    if (company.workstations.length >= currentMax) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Capacidade Predial Atingida',
          message: `Seu escritório atual suporta no máximo ${currentMax} mesas. Faça uma reforma predial ou mude de sede corporativa para instalar mais estações.`,
          type: 'warning',
        })
      );
      setIsRenovationModalOpen(true);
      return;
    }

    const cost = 800;
    if (finance.cash < cost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: 'Você precisa de pelo menos R$ 800 para comprar uma nova estação de trabalho.',
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: cost,
        category: 'equipamentos',
        description: 'Compra de nova Estação de Trabalho Operacional (Mobiliário + PC)',
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(buyWorkstation({ roomName: 'Operações', qualityLevel: 1 }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Nova Estação Adquirida',
        message: 'A estação foi instalada e está pronta para receber um novo colaborador.',
        type: 'success',
      })
    );
  }, [dispatch, finance.cash, game.time, company.workstations.length, company.currentOfficeMaxDesks, company.officeBuilding]);

  const handleRepairDesk = useCallback((deskId: string) => {
    const cost = 150;
    if (finance.cash < cost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: 'Você precisa de R$ 150 para consertar a mobília danificada.',
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: cost,
        category: 'equipamentos',
        description: 'Manutenção e reparo de mobília danificada',
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(repairWorkstation(deskId));
  }, [dispatch, finance.cash, game.time]);

  const handleHire = useCallback((candidateId: string, workstationId: string | null) => {
    if (finance.cash < 0) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Contratação Bloqueada',
          message: 'Não é permitido contratar com saldo de caixa negativo.',
          type: 'danger',
        })
      );
      return;
    }

    const candidate = employee.candidates.find((c) => c.id === candidateId);
    if (!candidate) return;

    dispatch(hireEmployee({ candidateId, workstationId, day: game.time.day }));
    if (workstationId) {
      dispatch(assignWorkstation({ workstationId, employeeId: candidateId }));
    }

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Novo Colaborador Admitido (CLT)',
        message: `${candidate.name} ingressou na equipe como ${candidate.role} no departamento ${candidate.department}.`,
        type: 'success',
      })
    );
  }, [dispatch, finance.cash, employee.candidates, game.time]);

  const handleFire = useCallback((
    employeeId: string,
    type: 'justa_causa' | 'sem_justa_causa',
    reason: string
  ) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    if (emp.workstationId) {
      dispatch(assignWorkstation({ workstationId: emp.workstationId, employeeId: null }));
    }

    if (type === 'sem_justa_causa') {
      const severanceCost = emp.salary * 1.5;
      dispatch(
        addExpense({
          amount: severanceCost,
          category: 'salarios',
          description: `Rescisão Trabalhista CLT: Multa de 40% FGTS e Aviso Prévio (${emp.name})`,
          day: game.time.day,
          month: game.time.month,
        })
      );
    }

    dispatch(fireEmployee({ employeeId, dismissalType: type, reason }));
    if (selectedEmployeeForModalId === employeeId) {
      handleCloseEmployeeModal();
    }
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: `Colaborador Desligado (${type === 'justa_causa' ? 'Com Justa Causa' : 'Sem Justa Causa'})`,
        message: `${emp.name} teve o contrato CLT rescindido.`,
        type: 'warning',
      })
    );
  }, [dispatch, employee.employees, game.time, selectedEmployeeForModalId, handleCloseEmployeeModal]);

  const handlePromote = useCallback((employeeId: string) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    const roleProgression: Record<string, typeof emp.role> = {
      estagiario: 'auxiliar',
      auxiliar: 'assistente',
      assistente: 'analista',
      analista: 'coordenador',
      coordenador: 'supervisor',
      supervisor: 'gerente',
      gerente: 'diretor',
      diretor: 'vice_presidente',
      vice_presidente: 'vice_presidente',
    };

    const nextRole = roleProgression[emp.role] || emp.role;
    const newSalary = Math.round(emp.salary * 1.25);

    dispatch(promoteEmployee({ employeeId, newRole: nextRole, newSalary }));
    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch {
      // Confetti fallback
    }

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Promoção Concedida!',
        message: `${emp.name} foi promovido(a) a ${nextRole} com salário de R$ ${newSalary}.`,
        type: 'success',
      })
    );
  }, [dispatch, employee.employees, game.time]);

  const handleProduceBatch = useCallback((productId: string, quantity: number, totalCost: number) => {
    if (finance.cash < totalCost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: 'Caixa insuficiente para adquirir esta quantidade de insumos.',
          type: 'danger',
        })
      );
      return;
    }

    const prod = company.products.find((p) => p.id === productId);
    if (!prod) return;

    dispatch(
      addExpense({
        amount: totalCost,
        category: 'fornecedores',
        description: `Compra emergencial de insumos: ${quantity}x ${prod.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(produceStock({ productId, quantity }));
  }, [dispatch, finance.cash, company.products, game.time]);

  const handlePayOffLoanChunk = useCallback(() => {
    const amount = finance.bankLoan.monthlyInstallment * 2;
    if (finance.cash < amount) return;

    dispatch(payLoanInstallment({ day: game.time.day, month: game.time.month }));
    dispatch(payLoanInstallment({ day: game.time.day, month: game.time.month }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Amortização de Dívida',
        message: '2 parcelas do empréstimo bancário foram quitadas antecipadamente!',
        type: 'info',
      })
    );
  }, [dispatch, finance.bankLoan, finance.cash, game.time]);

  const handleAssignLawyer = useCallback((lawsuitId: string, lawyerId: string) => {
    if (lawyerId === 'external') {
      const cost = 1200;
      if (finance.cash < cost) {
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Saldo Insuficiente',
            message: 'Você precisa de R$ 1.200 para reter o escritório de advocacia externo.',
            type: 'danger',
          })
        );
        return;
      }
      dispatch(
        addExpense({
          amount: cost,
          category: 'juridico',
          description: 'Honorários advocatícios para defesa trabalhista',
          day: game.time.day,
          month: game.time.month,
        })
      );
    }

    dispatch(assignLawyerToLawsuit({ lawsuitId, lawyerId }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Defesa Trabalhista Habilitada',
        message: 'A procuração e contestação foram protocoladas no Tribunal do Trabalho.',
        type: 'info',
      })
    );
  }, [dispatch, finance.cash, game.time]);

  const handleSimulateHearing = useCallback((lawsuitId: string) => {
    const lawsuit = employee.lawsuits.find((l) => l.id === lawsuitId);
    if (!lawsuit) return;

    const isJustaCausa = lawsuit.dismissalType === 'justa_causa';
    const hasExternalLawyer = lawsuit.assignedLawyerId === 'external';
    
    const winProbability = hasExternalLawyer ? 0.65 : isJustaCausa ? 0.35 : 0.50;
    const isCompanyFavored = Math.random() < winProbability;

    let indemnificationPaid = 0;
    let reinstated = false;
    let judgeNotes = '';

    if (isCompanyFavored) {
      indemnificationPaid = Math.round(lawsuit.claimedAmount * 0.15);
      reinstated = false;
      judgeNotes = 'Julgo IMPROCEDENTES os pedidos principais de indenização agravada. A empresa demonstrou boa-fé e respeito aos termos contratuais da CLT.';
    } else {
      indemnificationPaid = Math.round(lawsuit.claimedAmount * (isJustaCausa ? 1.2 : 0.8));
      reinstated = isJustaCausa && Math.random() < 0.35;
      judgeNotes = isJustaCausa
        ? 'Descaracterizo a justa causa aplicada por rigor excessivo e falta de gradação pedagógica de penalidades. Condeno a reclamada ao pagamento de indenização substitutiva e reintegração.'
        : 'Condeno a reclamada ao pagamento das diferenças de aviso prévio e reflexos rescisórios previstos na CLT.';
    }

    dispatch(
      addExpense({
        amount: indemnificationPaid,
        category: 'juridico',
        description: `Cumprimento de Sentença Trabalhista (Juiz IA: ${lawsuit.employeeName})`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(
      resolveLawsuit({
        lawsuitId,
        verdict: {
          indemnificationPaid,
          reinstated,
          judgeNotes,
        },
      })
    );

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Sentença Trabalhista Proferida',
        message: `O Juiz IA proferiu a sentença do processo de ${lawsuit.employeeName}. Valor a pagar: R$ ${indemnificationPaid}.`,
        type: isCompanyFavored ? 'success' : 'danger',
      })
    );
  }, [dispatch, employee.lawsuits, game.time]);

  // Handler de Resposta a Diálogos Narrativos Pré-Formulados
  const handleSelectDialogueChoice = useCallback((choice: DialogueChoice) => {
    const activeDlg = game.activeDialogue;
    if (!activeDlg) return;

    if (choice.effects.moraleDelta) {
      dispatch(updateEmployeeMorale({ employeeId: activeDlg.employeeId, delta: choice.effects.moraleDelta }));
    }
    if (choice.effects.statusOverride) {
      dispatch(
        updateEmployeeStatus({
          employeeId: activeDlg.employeeId,
          status: choice.effects.statusOverride,
          thought: choice.text,
        })
      );
    }
    if (choice.effects.cashDelta) {
      if (choice.effects.cashDelta > 0) {
        dispatch(
          addRevenue({
            amount: choice.effects.cashDelta,
            category: 'outros',
            description: `Resultado de decisão executiva: ${activeDlg.employeeName}`,
            day: game.time.day,
            month: game.time.month,
          })
        );
      } else {
        dispatch(
          addExpense({
            amount: Math.abs(choice.effects.cashDelta),
            category: 'outros',
            description: `Investimento em decisão executiva: ${activeDlg.employeeName}`,
            day: game.time.day,
            month: game.time.month,
          })
        );
      }
    }

    dispatch(setActiveDialogue(null));
    dispatch(setSpeed(1)); // Retoma a velocidade normal
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Parecer Executivo Concluído',
        message: `Você despachou a solicitação de ${activeDlg.employeeName} com tom ${choice.tone}.`,
        type: 'info',
      })
    );
  }, [dispatch, game.activeDialogue, game.time]);

  // Handler de Resolução de Alertas Urgentes
  const handleResolveUrgentAlert = useCallback((_alertId: string, _actionId: string, actionType: string) => {
    if (actionType === 'repair_all') {
      const brokenDesks = company.workstations.filter((w) => w.isBroken);
      const totalCost = brokenDesks.length * 350;
      dispatch(
        addExpense({
          amount: totalCost,
          category: 'equipamentos',
          description: `Reparo emergencial de ${brokenDesks.length} estações de trabalho`,
          day: game.time.day,
          month: game.time.month,
        })
      );
      brokenDesks.forEach((w) => dispatch(repairWorkstation(w.id)));
    } else if (actionType === 'counter_offer') {
      const leader = employee.employees.find(
        (e) => ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'].includes(e.role) && e.morale < 20
      );
      if (leader) {
        dispatch(updateEmployeeMorale({ employeeId: leader.id, delta: 35 }));
        dispatch(
          addExpense({
            amount: leader.salary * 0.2,
            category: 'salarios',
            description: `Bônus de retenção de liderança: ${leader.name}`,
            day: game.time.day,
            month: game.time.month,
          })
        );
      }
    } else if (actionType === 'hire_cleaning_urgent') {
      dispatch(setCleaningService('outsourced'));
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Serviço de Limpeza Terceirizado Contratado',
          message: 'Equipe terceirizada acionada em caráter de urgência para regularizar as normas do condomínio!',
          type: 'success',
        })
      );
    }

    dispatch(setUrgentAlert(null));
    dispatch(setSpeed(1)); // Retoma a simulação
  }, [dispatch, company.workstations, employee.employees, game.time]);

  const handleAssignLeader = useCallback((department: DepartmentType, leaderId: string | null) => {
    dispatch(assignDepartmentLeader({ department, leaderId }));
  }, [dispatch]);

  const handleToggleDirective = useCallback((department: DepartmentType, directive: DelegationDirective) => {
    dispatch(toggleDelegationDirective({ department, directive }));
  }, [dispatch]);

  const handleStartDay = useCallback(() => {
    dispatch(startDay());
    dispatch(triggerEmployeeArrivals());
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Expediente Iniciado',
        message: `As operações do dia ${game.time.day} começaram. A equipe bateu o ponto e sentou nas mesas!`,
        type: 'info',
      })
    );
  }, [dispatch, game.time]);

  const handleEndDay = useCallback(() => {
    const grossRevenue = finance.todayRevenue;
    const operatingExpenses = finance.todayExpenses;
    const netProfit = grossRevenue - operatingExpenses;
    const totalSold = company.products.reduce((acc, p) => acc + p.soldTotal, 0);
    const totalMorale =
      employee.employees.length > 0
        ? Math.round(
            employee.employees.reduce((acc, e) => acc + e.morale, 0) /
              employee.employees.length
          )
        : 0;
    const incidents = employee.employees.filter((e) => e.status === 'incident').length;

    const recapData: DayRecapData = {
      day: game.time.day,
      month: game.time.month,
      grossRevenue,
      operatingExpenses,
      netProfit,
      unitsSold: totalSold,
      incidentsCount: incidents,
      moraleAverage: totalMorale,
      notableEvent:
        netProfit >= 0
          ? 'Expediente encerrado pelo Presidente com lucro operacional!'
          : 'Expediente encerrado pelo Presidente. Saldo diário com despesas elevadas.',
    };

    dispatch(endDay(recapData));
  }, [dispatch, finance.todayRevenue, finance.todayExpenses, company.products, employee.employees, game.time]);

  const handleAdvanceToNextDay = useCallback(() => {
    dispatch(advanceToNextDay());
    dispatch(resetDailyCounters());
    dispatch(resetEmployeesForPlanningPhase());
  }, [dispatch]);

  const handleReturnToMenu = useCallback(() => {
    dispatch(setSpeed(0));
    dispatch(setScreenMode('main_menu'));
  }, [dispatch]);

  const handleSetCleaningService = useCallback((service: 'none' | 'clt_cleaner' | 'outsourced') => {
    dispatch(setCleaningService(service));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Serviço de Limpeza Predial Atualizado',
        message: service === 'outsourced'
          ? 'Empresa terceirizada de limpeza contratada (R$ 450/mês). O escritório será limpo diariamente!'
          : 'Serviço terceirizado de limpeza suspenso.',
        type: service === 'outsourced' ? 'success' : 'warning',
      })
    );
  }, [dispatch, game.time]);

  const handlePerformRenovation = useCallback(() => {
    const building = company.officeBuilding;
    if (!building || !building.expansionPlan) return;

    const currentMax = company.currentOfficeMaxDesks || building.baseDesks;
    if (currentMax >= building.maxDesks) return;

    const plan = building.expansionPlan;
    if (finance.cash < plan.cost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente para Expansão',
          message: `Você precisa de ${formatCurrency(plan.cost)} para alugar o anexo/sala conjugada.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: plan.cost,
        category: 'equipamentos',
        description: `Locação e caução de sala anexa: ${plan.description}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    const unitIndex = (company.physicalUnits?.length || 1) + 1;
    const addedCondo = Math.round((building.condoFee || 0) * (plan.addedDesks / building.baseDesks));

    dispatch(
      rentAdditionalUnit({
        unitName: `Anexo ${String.fromCharCode(64 + unitIndex)} - ${plan.description}`,
        roomName: `Anexo ${String.fromCharCode(64 + unitIndex)}`,
        addedDesks: plan.addedDesks,
        monthlyRent: plan.rentIncrease || 0,
        condoFee: addedCondo,
        initialDeposit: plan.cost,
      })
    );

    if (plan.rentIncrease && plan.rentIncrease > 0) {
      dispatch(setMonthlyRent(finance.monthlyRent + plan.rentIncrease));
    }

    try {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.5 } });
    } catch {}

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Nova Sala/Anexo Alugado com Sucesso!',
        message: `Espaço incorporado à sede: +${plan.addedDesks} estações de trabalho liberadas!`,
        type: 'success',
      })
    );
  }, [company.officeBuilding, company.currentOfficeMaxDesks, company.physicalUnits, finance.cash, finance.monthlyRent, game.time, dispatch]);

  const handleBuyComfortUpgrade = useCallback((upgradeId: OfficeComfortUpgradeId) => {
    const upgrade = COMFORT_UPGRADES.find((u) => u.id === upgradeId);
    if (!upgrade) return;

    if (finance.cash < upgrade.cost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(upgrade.cost)} para instalar esta benfeitoria.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: upgrade.cost,
        category: 'equipamentos',
        description: `Instalação de benfeitoria predial: ${upgrade.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(installComfortUpgrade(upgradeId));

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Benfeitoria Instalada!',
        message: `${upgrade.name} foi instalado na sede corporativa.`,
        type: 'success',
      })
    );
  }, [finance.cash, game.time, dispatch]);

  const handleRelocateOffice = useCallback((newOffice: OfficeBuildingOption) => {
    if (company.workstations.length > newOffice.baseDesks) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Mudança Impossível',
          message: `Você possui ${company.workstations.length} mesas instaladas, mas o novo imóvel suporta apenas ${newOffice.baseDesks} mesas inicialmente.`,
          type: 'danger',
        })
      );
      return;
    }

    const totalCost = newOffice.initialDeposit + RELOCATION_FREIGHT_COST;
    if (finance.cash < totalCost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente para Mudança',
          message: `Você precisa de ${formatCurrency(totalCost)} (caução + frete de carreto).`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: newOffice.initialDeposit,
        category: 'aluguel',
        description: `Depósito caução da nova sede corporativa: ${newOffice.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(
      addExpense({
        amount: RELOCATION_FREIGHT_COST,
        category: 'outros',
        description: `Logística e transporte de mudança corporativa para ${newOffice.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(relocateOffice(newOffice));
    dispatch(setMonthlyRent(newOffice.monthlyRent));

    try {
      confetti({ particleCount: 60, spread: 80, origin: { y: 0.5 } });
    } catch {}

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Mudança de Sede Concluída!',
        message: `A sede da ${company.name} agora opera em: ${newOffice.name}!`,
        type: 'success',
      })
    );

    setIsRenovationModalOpen(false);
  }, [company.workstations.length, company.name, finance.cash, game.time, dispatch]);

  return {
    game,
    company,
    finance,
    employee,
    isRenovationModalOpen,
    handleOpenRenovations,
    handleCloseRenovations,
    handlePerformRenovation,
    handleBuyComfortUpgrade,
    handleRelocateOffice,
    isEmployeeModalOpen,
    selectedEmployeeForModal,
    handleOpenEmployeeModal,
    handleCloseEmployeeModal,
    handleSetEmployeeDailyTask,
    handleTransferDepartment,
    handleGiveFeedback,
    handleSetSpeed,
    handleSelectTab,
    handleUpdateWorkshift,
    handleBuyDesk,
    handleRepairDesk,
    handleHire,
    handleFire,
    handlePromote,
    handleProduceBatch,
    handlePayOffLoanChunk,
    handleAssignLawyer,
    handleSimulateHearing,
    handleSelectDialogueChoice,
    handleResolveUrgentAlert,
    handleAssignLeader,
    handleToggleDirective,
    handleStartDay,
    handleEndDay,
    handleAdvanceToNextDay,
    handleReturnToMenu,
    hasCltCleaner: employee.employees.some((e) => e.role === 'auxiliar'),
    handleSetCleaningService,
    setSelectedEmployeeId: (id: string | null) => dispatch(setSelectedEmployeeId(id)),
  };
};
