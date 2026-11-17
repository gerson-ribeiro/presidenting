import { useCallback, useState, useMemo, useEffect } from 'react';
import { useStore } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/Core/Hooks/useRedux';
import type { RootState } from '@/Core/Redux/store';
import {
  setSpeed,
  setActiveTab,
  setSelectedEmployeeId,
  addNotification,
  setWorkshift,
  setUrgentAlert,
  setActiveDialogue,
  dismissOfficeEvent,
  startDay,
  endDay,
  updateRecapInquiryStatus,
  advanceToNextDay,
  setScreenMode,
  startCourtHearing,
  updateCourtHearingState,
  closeCourtHearing,
} from '@/Core/Redux/slices/gameSlice';
import {
  buyWorkstation,
  repairWorkstation,
  assignWorkstation,
  assignDepartmentLeader,
  toggleDelegationDirective,
  rentAdditionalUnit,
  setCleaningService,
  installComfortUpgrade,
  relocateOffice,
  buyRawMaterials,
  setSelectedSupplier,
  setITSupportService,
  setITSupportOption,
  updateProductPrice,
  addNewProduct,
  produceProductBatch,
  claimQuestReward,
  updateQuestProgress,
  syncDailyRealQuests,
  unlockPresidentSkill,
  setPresidentProLabore,
  buyPersonalAsset,
  launchMarketingCampaign,
  delegateMarketing,
  updateReputation,
  updateCleanliness,
  breakRandomWorkstation,
  repairAllWorkstations,
  startPatentResearch,
  advancePatentResearchDay,
  registerPatentINPI,
  setSatisfactionSurvey,
  retaliateSurveyResponse,
  punishSurveyResponse,
  recordSale,
} from '@/Core/Redux/slices/companySlice';
import { generateSatisfactionSurvey } from '@/GameEngine/Satisfaction/satisfactionEngine';
import { IT_SERVICE_CATALOG } from '@/Shared/Constants/itServiceCatalog';
import { getTodayRealDateString } from '@/Shared/Constants/questsCatalog';
import { getRoleTitle } from '@/Shared/Utils/formatters';
import type {
  PresidentSkillId,
  PersonalAssetId,
  MarketingCampaignOption,
  OfficeEventChoice,
  Product,
} from '@/Shared/Types';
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
  settleLawsuit,
  resolveLawsuit,
  reinstateEmployee,
  updateEmployeeMorale,
  updateEmployeeStatus,
  triggerEmployeeArrivals,
  resetEmployeesForPlanningPhase,
  setEmployeeDailyTask,
  setEmployeeDelegatedRole,
  transferEmployeeDepartment,
  giveEmployeeFeedback,
  replenishCandidates,
  clearEmployeesAtEndOfDay,
  updateEmployeeStats,
  applyTeamWideEffects,
  applySocialEventEffects,
} from '@/Core/Redux/slices/employeeSlice';
import {
  buyStock,
  sellStock,
  signConsultingContract,
  cancelConsultingContract,
  bidPublicTender,
  cancelPublicTender,
  acceptCommercialInquiry,
  rejectCommercialInquiry,
  takeoverAsSubsidiary,
  mergeCompetitor,
  liquidateCompetitorAssets,
  buyEspionageReport,
  processDailyMarket,
  openNewspaperModal,
  closeNewspaperModal,
} from '@/Core/Redux/slices/marketSlice';
import { createInitialMarketState, generateCorporateEspionageReport } from '@/GameEngine/Market/marketEngine';
import {
  buildEmployeeDayRecords,
  buildBranchDayRecords,
  processEndOfDayBranches,
} from '@/GameEngine/Economy/financialEngine';
import { useBranchManagement } from './useBranchManagement';
import { GameStorage } from '@/GameEngine/GameStorage';
import { store } from '@/Core/Redux/store';
import { useGameLoop } from '@/GameEngine/Loop/gameLoop';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';
import type {
  GameSpeed,
  WorkshiftSettings,
  DialogueChoice,
  DepartmentType,
  DelegationDirective,
  DayRecapData,
  OfficeBuildingOption,
  MarketState,
  OfficeComfortUpgradeId,
  Employee,
  EmployeeDailyTask,
  EmployeeDelegatedRole,
  ComputerDeviceType,
  OperatingSystemType,
  CommercialInquiry,
  ITSupportServiceType,
  DefenseArgumentOption,
} from '@/Shared/Types';
import { CLAIM_CATEGORY_CATALOG } from '@/Shared/Constants/lawsuitCatalog';
import {
  COMFORT_UPGRADES,
  RELOCATION_FREIGHT_COST,
} from '@/Shared/Constants/officeCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import confetti from 'canvas-confetti';

export const useCompanyScreen = () => {
  const dispatch = useAppDispatch();
  const reduxStore = useStore<RootState>();
  const game = useAppSelector((state) => state.game);
  const company = useAppSelector((state) => state.company);
  const finance = useAppSelector((state) => state.finance);
  const employee = useAppSelector((state) => state.employee);
  const defaultMarket = useMemo(() => createInitialMarketState(), []);
  const market: MarketState = useAppSelector((state: any) => state.market) || defaultMarket;

  // Ativa o loop do jogo
  useGameLoop();

  const persistGame = useCallback(() => {
    try {
      const currentState = store.getState();
      GameStorage.save({
        game: currentState.game,
        company: currentState.company,
        finance: currentState.finance,
        employees: currentState.employee,
        market: currentState.market,
      });
    } catch (e) {
      console.error('Falha ao persistir estado do jogo:', e);
    }
  }, []);

  const branchManagement = useBranchManagement(persistGame);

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
  const [isBuyWorkstationModalOpen, setIsBuyWorkstationModalOpen] = useState<boolean>(false);

  const handleOpenRenovations = useCallback(() => {
    setIsRenovationModalOpen(true);
  }, []);

  const handleCloseRenovations = useCallback(() => {
    setIsRenovationModalOpen(false);
  }, []);

  const handleCloseBuyDesk = useCallback(() => {
    setIsBuyWorkstationModalOpen(false);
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

  // Modal de Pesquisa de Satisfação & Clima
  const [isSatisfactionSurveyModalOpen, setIsSatisfactionSurveyModalOpen] = useState<boolean>(false);

  const handleOpenSatisfactionSurvey = useCallback(() => {
    const currentState = store.getState();
    if (!currentState.company.lastSatisfactionSurvey) {
      const initialSurvey = generateSatisfactionSurvey(currentState);
      dispatch(setSatisfactionSurvey(initialSurvey));
    }
    setIsSatisfactionSurveyModalOpen(true);
  }, [dispatch]);

  const handleCloseSatisfactionSurvey = useCallback(() => {
    setIsSatisfactionSurveyModalOpen(false);
  }, []);

  const handleRunNewSatisfactionSurvey = useCallback(() => {
    const hasHrStaff = employee.employees.some(
      (e) => e.department === 'RH' && e.status !== 'absent'
    );

    if (!hasHrStaff) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Pesquisa Bloqueada: Sem Equipe de RH',
          message: 'Você precisa ter ao menos 1 colaborador alocado no departamento de RH (ou um Gestor de RH delegado) para estruturar a pesquisa de clima!',
          type: 'danger',
        })
      );
      return;
    }

    if (finance.cash < 200) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: 'Você precisa de R$ 200 para aplicar novo formulário interno de RH.',
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: 200,
        category: 'outros',
        description: 'Aplicação de Pesquisa Interna de Satisfação e Clima de RH',
        day: game.time.day,
        month: game.time.month,
      })
    );

    const currentState = store.getState();
    const newSurvey = generateSatisfactionSurvey(currentState);
    dispatch(setSatisfactionSurvey(newSurvey));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Pesquisa de Clima Concluída',
        message: `Novo relatório gerado com nota média de ${newSurvey.averageRating.toFixed(1)}/10 (${newSurvey.generalVerdict}).`,
        type: newSurvey.averageRating >= 7.5 ? 'success' : newSurvey.averageRating < 5 ? 'warning' : 'info',
      })
    );
    persistGame();
  }, [dispatch, finance.cash, game.time, persistGame]);

  const handleRetaliateFireEmployee = useCallback((employeeId: string) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    soundEngine.play('demissao_choro');
    dispatch(
      fireEmployee({
        employeeId,
        dismissalType: 'sem_justa_causa',
        reason: 'Demissão discriminatória e retaliação direta após resposta desfavorável em pesquisa interna de clima organizacional.',
        forceLawsuit: true,
        claimCategory: 'perseguicao_satisfacao',
        day: game.time.day,
      })
    );
    dispatch(retaliateSurveyResponse({ employeeId }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '🚨 RETALIAÇÃO PATRONAL EXECUTADA!',
        message: `${emp.name} foi demitido(a) por reclamar na pesquisa! Uma reclamatória de retaliação e perseguição já deu entrada no TRT.`,
        type: 'danger',
      })
    );
    persistGame();
  }, [dispatch, employee.employees, game.time, persistGame]);

  const handleCynicalTransfer = useCallback((employeeId: string, department: DepartmentType) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    soundEngine.play('error_buzzer');
    dispatch(transferEmployeeDepartment({ employeeId, department, isCynicalPunishment: true }));
    dispatch(punishSurveyResponse({ employeeId }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '😈 CASTIGO CÍNICO APLICADO!',
        message: `"Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!" - ${emp.name} está desmotivado(a) e propenso(a) a atrasos e faltas.`,
        type: 'warning',
      })
    );
    persistGame();
  }, [dispatch, employee.employees, game.time, persistGame]);

  const handleStartPatentResearch = useCallback((patentId: string) => {
    const patent = company.patents?.find((p) => p.id === patentId);
    if (!patent) return;

    if (company.activeResearchId) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Laboratório Ocupado',
          message: 'Sua equipe técnica já está pesquisando outro projeto de P&D.',
          type: 'warning',
        })
      );
      return;
    }

    if (finance.cash < patent.researchCost) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(patent.researchCost)} para iniciar a pesquisa deste projeto.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: patent.researchCost,
        category: 'equipamentos',
        description: `P&D: Início do projeto tecnológico ${patent.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(startPatentResearch({ patentId }));
    soundEngine.play('bip_click');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '🔬 Projeto de P&D Iniciado',
        message: `A equipe começou o desenvolvimento de ${patent.name}. Progresso avançará nos próximos dias úteis (${patent.researchDaysTotal} dias).`,
        type: 'info',
      })
    );
    persistGame();
  }, [dispatch, company.patents, company.activeResearchId, finance.cash, game.time, persistGame]);

  const handleRegisterPatentINPI = useCallback((patentId: string) => {
    const patent = company.patents?.find((p) => p.id === patentId);
    if (!patent) return;

    if (finance.cash < patent.inpiRegistrationCost) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(patent.inpiRegistrationCost)} para recolher as taxas de depósito do INPI.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: patent.inpiRegistrationCost,
        category: 'juridico',
        description: `INPI: Depósito e registro oficial de patente industrial - ${patent.name}`,
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(registerPatentINPI({ patentId, day: game.time.day }));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '🏛️ PATENTE CONCEDIDA PELO INPI!',
        message: `${patent.name} foi patenteada e homologada! Sua empresa passa a faturar +${formatCurrency(patent.dailyRoyaltiesRevenue)}/dia em royalties industriais passivos.`,
        type: 'success',
      })
    );
    persistGame();
  }, [dispatch, company.patents, finance.cash, game.time, persistGame]);

  const handleTransferDepartment = useCallback(
    (employeeId: string, department: DepartmentType, isCynicalPunishment?: boolean) => {
      dispatch(transferEmployeeDepartment({ employeeId, department, isCynicalPunishment }));
      if (isCynicalPunishment) {
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: '😈 Transferência Punitiva Aplicada',
            message: '"Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!" Colaborador abalado, propenso a faltas e atrasos.',
            type: 'warning',
          })
        );
      } else {
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Lotação Alterada',
            message: `Colaborador transferido para o setor de ${department}.`,
            type: 'info',
          })
        );
      }
      persistGame();
    },
    [dispatch, game.time, persistGame]
  );

  const handleGiveFeedback = useCallback(
    (employeeId: string, type: 'praise' | 'reprimand' | 'coffee') => {
      const hasBroncaSemCulpa = company.unlockedPresidentSkills?.includes('skill_bronca_sem_culpa');
      const hasCafeTurbinado = company.unlockedPresidentSkills?.includes('skill_cafe_turbinado');

      dispatch(
        giveEmployeeFeedback({
          employeeId,
          type,
          hasBroncaSemCulpa,
          hasCafeTurbinado,
        })
      );

      if (type === 'coffee') {
        soundEngine.play('gole_cafe');
      } else if (type === 'reprimand') {
        soundEngine.play('error_buzzer');
      } else if (type === 'praise') {
        soundEngine.play('level_up_fanfare');
      }

      const feedbackDetails = {
        praise: { title: 'Elogio Presidencial', msg: 'Colaborador elogiado! Moral e lealdade aumentaram.' },
        reprimand: {
          title: hasBroncaSemCulpa ? '🗣️ Bronca Pedagógica (Coach)' : 'Puxão de Orelha',
          msg: hasBroncaSemCulpa
            ? 'Bronca enérgica aplicada! Drama reduzido e foco ampliado SEM perda de moral.'
            : 'Advertência aplicada! Colaborador interrompeu distrações e voltou ao trabalho.',
        },
        coffee: {
          title: hasCafeTurbinado ? '☕ Espresso Sagrado' : 'Café Oferecido',
          msg: hasCafeTurbinado
            ? 'Espresso especial servido! Colaborador com recarga máxima de energia e moral.'
            : 'Café expresso oferecido pelo Presidente. Energia e moral revigorados!',
        },
      };

      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: feedbackDetails[type].title,
          message: feedbackDetails[type].msg,
          type: type === 'reprimand' && !hasBroncaSemCulpa ? 'warning' : 'success',
        })
      );

      const todayRealDate = getTodayRealDateString();
      dispatch(updateQuestProgress({ questId: `daily_feedback_${todayRealDate}`, increment: 1 }));
    },
    [dispatch, game.time, company.unlockedPresidentSkills]
  );

  const handleBuyDesk = useCallback(() => {
    setIsBuyWorkstationModalOpen(true);
  }, []);

  const handleConfirmBuyWorkstation = useCallback((config: {
    computerType: ComputerDeviceType;
    computerModel: string;
    os: OperatingSystemType;
    cpu: string;
    ramGb: number;
    storage: string;
    totalStationCost: number;
  }) => {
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

    if (finance.cash < config.totalStationCost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(config.totalStationCost)} para comprar esta estação de trabalho.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: config.totalStationCost,
        category: 'equipamentos',
        description: `Compra de Estação de Trabalho: ${config.computerModel} (${config.os})`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(
      buyWorkstation({
        roomName: 'Operações',
        qualityLevel: 1,
        computerType: config.computerType,
        computerModel: config.computerModel,
        os: config.os,
        cpu: config.cpu,
        ramGb: config.ramGb,
        storage: config.storage,
        computerCost: config.totalStationCost - 350,
      })
    );

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Nova Estação Instalada',
        message: `Estação com ${config.computerModel} (${config.os}) instalada com sucesso no salão operacional!`,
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

    dispatch(updateQuestProgress({ questId: 'ms_primeiro_clt', setCount: 1 }));
    if (company.president.personalAssets?.includes('asset_terno_italiano')) {
      dispatch(updateEmployeeMorale({ employeeId: candidateId, delta: 15 }));
    }

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Novo Colaborador Admitido (CLT)',
        message: `${candidate.name} ingressou na equipe como ${candidate.role} no departamento ${candidate.department}.`,
        type: 'success',
      })
    );
  }, [dispatch, finance.cash, employee.candidates, game.time, company.president.personalAssets]);

  const handleFire = useCallback((
    employeeId: string,
    type: 'justa_causa' | 'sem_justa_causa',
    reason: string
  ) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    soundEngine.play('demissao_choro');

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

    dispatch(fireEmployee({ employeeId, dismissalType: type, reason, day: game.time.day }));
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

  const handlePromote = useCallback((employeeId: string, targetRole?: Employee['role'], customSalary?: number) => {
    const emp = employee.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    if (emp.role === 'vice_presidente') {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Promoção Bloqueada',
          message: `${emp.name} já ocupa o cargo máximo da empresa (Vice-Presidente)!`,
          type: 'warning',
        })
      );
      return;
    }

    const ALL_ROLES: Employee['role'][] = [
      'estagiario', 'auxiliar', 'assistente', 'analista', 'coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'
    ];
    const curIdx = ALL_ROLES.indexOf(emp.role);
    const nextRole = targetRole || (curIdx >= 0 && curIdx < ALL_ROLES.length - 1 ? ALL_ROLES[curIdx + 1] : emp.role);
    const stepDiff = Math.max(1, ALL_ROLES.indexOf(nextRole) - curIdx);
    const newSalary = customSalary || Math.round(emp.salary * Math.pow(1.25, stepDiff));

    dispatch(promoteEmployee({ employeeId, newRole: nextRole, newSalary }));
    soundEngine.play('level_up_fanfare');
    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch {
      // Confetti fallback
    }

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Promoção Concedida!',
        message: `${emp.name} foi promovido(a) a ${getRoleTitle(nextRole)} com salário de R$ ${newSalary}.`,
        type: 'success',
      })
    );
  }, [dispatch, employee.employees, game.time]);

  const handleReplenishCandidates = useCallback(() => {
    dispatch(replenishCandidates());
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Novos Currículos Recebidos!',
        message: 'A agência de recrutamento e o RH adicionaram novos candidatos ao banco de talentos CLT.',
        type: 'success',
      })
    );
  }, [dispatch, game.time]);

  const handleProduceBatch = useCallback((productId: string, batchUnits: number, rawMaterialsCost: number = 10) => {
    const hasProductionStaff = employee.employees.some(
      (e) => (e.department === 'Producao' || e.department === 'TI' || e.delegatedRole === 'production_supervisor') && e.status !== 'absent'
    );

    if (!hasProductionStaff) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Produção Bloqueada: Sem Equipe',
          message: 'Você não possui colaboradores em Produção, TI/Desenvolvimento ou Supervisor na fábrica. Contrate equipe de produção na aba RH!',
          type: 'danger',
        })
      );
      return;
    }

    if (company.rawMaterials < rawMaterialsCost) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Estoque Insuficiente de Matéria-Prima',
          message: `Você precisa de ${rawMaterialsCost} unidades de matéria-prima no almoxarifado (você possui ${company.rawMaterials}). Adquira mais na aba Fornecedores!`,
          type: 'danger',
        })
      );
      return;
    }

    const prod = company.products.find((p) => p.id === productId);
    if (!prod) return;

    dispatch(produceProductBatch({ productId, batchUnits, rawMaterialsCost }));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Lote Fabricado com Sucesso',
        message: `Produzidas +${batchUnits} unidades de ${prod.name} consumindo ${rawMaterialsCost} insumos.`,
        type: 'success',
      })
    );
    persistGame();
  }, [dispatch, company.rawMaterials, company.products, game.time, persistGame]);

  const handleBuyRawMaterials = useCallback((supplierId: string, units: number, totalCost: number) => {
    const hasDiscount = company.unlockedPresidentSkills?.includes('skill_negociacao_insumos');
    const activeShock = market.activeMacroShock;
    const shockMultiplier = (activeShock && activeShock.daysRemaining > 0 && activeShock.effects?.rawMaterialCostMultiplier)
      ? activeShock.effects.rawMaterialCostMultiplier
      : 1.0;
    let finalCost = Math.round(totalCost * shockMultiplier);
    if (hasDiscount) finalCost = Math.round(finalCost * 0.85);

    if (finance.cash < finalCost) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(finalCost)} para comprar este lote de matéria-prima.${shockMultiplier > 1.0 ? ` (Aumento de +${Math.round((shockMultiplier - 1) * 100)}% pela crise: ${activeShock?.title})` : ''}`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: finalCost,
        category: 'fornecedores',
        description: `Compra de ${units} un de matéria-prima (${supplierId})${shockMultiplier !== 1.0 ? ` [Crise: ${shockMultiplier > 1 ? '+' : ''}${Math.round((shockMultiplier - 1) * 100)}%]` : ''}${hasDiscount ? ' [-15% Choro de Comprador]' : ''}`,
        day: game.time.day,
        month: game.time.month,
      })
    );
    dispatch(buyRawMaterials({ units }));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Insumos Recebidos no Almoxarifado',
        message: `+${units} unidades de matéria-prima adicionadas ao estoque por ${formatCurrency(finalCost)}${hasDiscount ? ' (com 15% de desconto de habilidade!)' : ''}.`,
        type: 'success',
      })
    );
    persistGame();
  }, [dispatch, finance.cash, game.time, persistGame, company.unlockedPresidentSkills]);

  const handleSetSelectedSupplier = useCallback((supplierId: string) => {
    dispatch(setSelectedSupplier(supplierId));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Fornecedor Padrão Atualizado',
        message: 'Novo fornecedor homologado para compras corporativas automáticas.',
        type: 'info',
      })
    );
    persistGame();
  }, [dispatch, game.time, persistGame]);

  const handleSetITSupportService = useCallback((service: ITSupportServiceType) => {
    dispatch(setITSupportService(service));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Serviço de Suporte de TI Atualizado',
        message: service === 'outsourced'
          ? 'Suporte terceirizado de TI ativado. Chamados e lentidão serão investigados e resolvidos!'
          : service === 'clt_technician'
          ? 'Suporte interno alocado com técnico CLT.'
          : 'Suporte de TI desativado.',
        type: service === 'none' ? 'warning' : 'success',
      })
    );
    persistGame();
  }, [dispatch, game.time, persistGame]);

  const handleSetITSupportOption = useCallback((optionId: string) => {
    dispatch(setITSupportOption(optionId));
    dispatch(setITSupportService('outsourced'));
    const itOption = IT_SERVICE_CATALOG.find((o) => o.id === optionId) || IT_SERVICE_CATALOG[0];
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Empresa Terceirizada de TI Contratada',
        message: `${itOption.providerName} contratada com o plano ${itOption.name} (${formatCurrency(itOption.monthlyCost)}/mês). Estabilidade de hardware e laudos garantidos!`,
        type: 'success',
      })
    );
    persistGame();
  }, [dispatch, game.time, persistGame]);

  const handleUpdateProductPrice = useCallback((productId: string, newPrice: number) => {
    dispatch(updateProductPrice({ productId, newPrice }));
    persistGame();
  }, [dispatch, persistGame]);

  const handleAddNewProduct = useCallback((product: Product) => {
    dispatch(addNewProduct(product));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Novo Produto Homologado!',
        message: `${product.name} agora está ativo no catálogo corporativo de vendas.`,
        type: 'success',
      })
    );
    persistGame();
  }, [dispatch, game.time, persistGame]);

  const handleSetEmployeeDelegatedRole = useCallback((employeeId: string, role: EmployeeDelegatedRole) => {
    dispatch(setEmployeeDelegatedRole({ employeeId, role }));
    const emp = employee.employees.find((e) => e.id === employeeId);
    const empName = emp ? emp.name : 'Colaborador';
    const roleLabels: Record<EmployeeDelegatedRole, string> = {
      none: 'atividades normais de setor',
      purchasing_manager: 'Gestor de Compras & Suprimentos',
      production_supervisor: 'Supervisor de Produção',
      pricing_manager: 'Gestor de Preços e Margem',
      treasury_manager: 'Tesoureiro e Contas a Pagar',
      legal_counsel: 'Assessor Jurídico e Compliance',
      market_trader: 'Operador de Ações e Bolsa',
      it_technician: 'Técnico de Suporte de TI',
    };
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Delegação Presidencial Atualizada',
        message: `${empName} designado(a) para: ${roleLabels[role]}.`,
        type: 'info',
      })
    );
    persistGame();
  }, [dispatch, employee.employees, game.time, persistGame]);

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

  const handleAssignLawyer = useCallback((
    lawsuitId: string,
    lawyerId: string,
    lawyerType?: 'internal' | 'external' | 'president'
  ) => {
    const type = lawyerType ?? (lawyerId === 'external' ? 'external' : lawyerId === 'president' ? 'president' : 'internal');
    const lawyerCost = type === 'external' ? 1200 : 0;

    if (lawyerCost > 0) {
      if (finance.cash < lawyerCost) {
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Caixa Insuficiente',
            message: 'Você precisa de B$ 1.200 para reter o escritório de advocacia trabalhista externo.',
            type: 'danger',
          })
        );
        return;
      }
      dispatch(
        addExpense({
          amount: lawyerCost,
          category: 'juridico',
          description: 'Honorários advocatícios para contratação de escritório externo especializado',
          day: game.time.day,
          month: game.time.month,
        })
      );
    }

    dispatch(assignLawyerToLawsuit({ lawsuitId, lawyerId, lawyerType: type, lawyerCost }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Defesa Trabalhista Habilitada',
        message: 'A procuração e a contestação inicial foram autuadas no Tribunal do Trabalho. A audiência está pronta para abertura!',
        type: 'info',
      })
    );
  }, [dispatch, finance.cash, game.time]);

  const handleOpenCourtHearing = useCallback((lawsuitId: string) => {
    const lawsuit = employee.lawsuits.find((l) => l.id === lawsuitId);
    if (!lawsuit) return;

    const claimInfo = lawsuit.claimCategory
      ? CLAIM_CATEGORY_CATALOG[lawsuit.claimCategory]
      : CLAIM_CATEGORY_CATALOG.horas_extras;

    const suggestedSettlement = Math.round(lawsuit.claimedAmount * (claimInfo.baseSettlementRatio || 0.5));

    dispatch(
      startCourtHearing({
        lawsuitId,
        phase: 'conciliation',
        settlementOffer: suggestedSettlement,
        judgeDialog: 'Declaro aberta a presente sessão de instrução e julgamento perante esta Vara da Justiça do Trabalho. Em cumprimento ao art. 764 da CLT, proponho a conciliação prévia entre as partes. A reclamada possui proposta de acordo para extinção do litígio?',
        claimantDialog: 'Sofri prejuízos irreparáveis no exercício de minhas atividades laborais e pleiteio a reparação cabal de todos os direitos sonegados pela empresa!',
        companyDialog: 'A reclamada contesta a totalidade dos pedidos da petição inicial, mas está disposta a avaliar uma composição razoável para encerrar a lide.',
      })
    );
  }, [dispatch, employee.lawsuits]);

  const handleCloseCourtHearing = useCallback(() => {
    dispatch(closeCourtHearing());
  }, [dispatch]);

  const handleProposeSettlement = useCallback((lawsuitId: string, agreedAmount: number) => {
    const lawsuit = employee.lawsuits.find((l) => l.id === lawsuitId);
    if (!lawsuit) return;

    if (finance.cash < agreedAmount) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente para Acordo',
          message: `Você precisa de ${formatCurrency(agreedAmount)} em caixa para homologar este termo de conciliação.`,
          type: 'danger',
        })
      );
      return;
    }

    const claimInfo = lawsuit.claimCategory
      ? CLAIM_CATEGORY_CATALOG[lawsuit.claimCategory]
      : CLAIM_CATEGORY_CATALOG.horas_extras;

    const minAcceptable = Math.round(lawsuit.claimedAmount * (claimInfo.baseSettlementRatio * 0.75));

    if (agreedAmount >= minAcceptable) {
      // Reclamante aceita o acordo!
      dispatch(
        addExpense({
          amount: agreedAmount,
          category: 'juridico',
          description: `Cumprimento de Acordo Homologado no TRT (${lawsuit.employeeName})`,
          day: game.time.day,
          month: game.time.month,
        })
      );

      dispatch(
        settleLawsuit({
          lawsuitId,
          agreedAmount,
          notes: `Acordo homologado em juízo no valor de ${formatCurrency(agreedAmount)}, com quitação plena, geral e irrevogável do extinto contrato de trabalho.`,
        })
      );

      dispatch(
        updateCourtHearingState({
          phase: 'verdict',
          judgeDialog: `HOMOLOGO por sentença o termo de conciliação judicial no valor de ${formatCurrency(agreedAmount)}, extinguindo o processo com resolução do mérito nos termos da CLT. Sem ordem de reintegração.`,
          claimantDialog: 'Acordo aceito. Dou plena quitação à empresa e encerro todas as minhas reclamações.',
          companyDialog: 'Termo de acordo homologado e quitado com sucesso.',
        })
      );

      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Acordo Trabalhista Homologado!',
          message: `O acordo de ${formatCurrency(agreedAmount)} com ${lawsuit.employeeName} encerrou o processo sem risco de reintegração.`,
          type: 'success',
        })
      );
    } else {
      // Reclamante recusa a proposta
      dispatch(
        updateCourtHearingState({
          phase: 'defense',
          settlementRejected: true,
          judgeDialog: 'Diante da recusa da parte reclamante por considerar o valor ofertado irrisório, declaro frustrada a conciliação prévia. Passemos à fase de instrução e sustentação da defesa.',
          claimantDialog: `Proposta de ${formatCurrency(agreedAmount)} é irrisória e desrespeitosa perante o abalo sofrido! Não abro mão de todos os meus direitos na CLT. Vamos a julgamento!`,
          companyDialog: 'Seja como for, a reclamada sustentará sua tese defensiva perante o magistrado.',
        })
      );
    }
  }, [dispatch, employee.lawsuits, finance.cash, game.time]);

  const handleRejectSettlementAndGoToDefense = useCallback((_lawsuitId: string) => {
    dispatch(
      updateCourtHearingState({
        phase: 'defense',
        judgeDialog: 'Não havendo interesse das partes na composição amigável prévia, declaro aberta a fase de instrução e produção de teses defensivas.',
        claimantDialog: 'Reitero todos os pedidos da exordial e aguardo a condenação exemplar da empresa!',
        companyDialog: 'A defesa demonstrará a estrita lisura e regularidade dos atos corporativos da diretoria.',
      })
    );
  }, [dispatch]);

  const handleSelectDefenseArgument = useCallback((lawsuitId: string, argument: DefenseArgumentOption) => {
    const lawsuit = employee.lawsuits.find((l) => l.id === lawsuitId);
    if (!lawsuit) return;

    const claimInfo = lawsuit.claimCategory
      ? CLAIM_CATEGORY_CATALOG[lawsuit.claimCategory]
      : CLAIM_CATEGORY_CATALOG.horas_extras;

    let lawyerCompetence = 50;
    if (lawsuit.lawyerType === 'external') {
      lawyerCompetence = 78;
    } else if (lawsuit.lawyerType === 'internal' && lawsuit.assignedLawyerId) {
      const lawyerEmp = employee.employees.find((e) => e.id === lawsuit.assignedLawyerId);
      lawyerCompetence = lawyerEmp ? lawyerEmp.skills.competence : 55;
    } else if (lawsuit.lawyerType === 'president') {
      lawyerCompetence = 50;
    }

    const baseWinRate = (lawyerCompetence / 100) * 0.65;
    const finalWinRate = Math.max(0.1, Math.min(0.9, baseWinRate + argument.winRateDelta));
    const roll = Math.random();

    let verdictType: 'improcedente' | 'procedente_parcial' | 'procedente_total';
    let indemnificationPaid = 0;
    let reinstated = false;
    let judgeNotes = '';

    if (roll < finalWinRate) {
      verdictType = 'improcedente';
      indemnificationPaid = 0;
      reinstated = false;
      judgeNotes = `Julgo TOTALMENTE IMPROCEDENTES os pedidos formulados por ${lawsuit.employeeName}. A reclamada logrou comprovar a regularidade formal de seus atos com esteio na tese sustentada (${argument.title}). Custas dispensadas por gratuidade judiciária.`;
    } else if (roll < finalWinRate + 0.35) {
      verdictType = 'procedente_parcial';
      indemnificationPaid = Math.round(lawsuit.claimedAmount * 0.40 * argument.costPenaltyMultiplier);
      reinstated = false;
      judgeNotes = `Julgo PROCEDENTES EM PARTE os pedidos exordiais. Reconheço diferenças parciais decorrentes do extinto vínculo, fixando a condenação em ${formatCurrency(indemnificationPaid)}. Indefiro a reintegração por incompatibilidade no ambiente laboral.`;
    } else {
      verdictType = 'procedente_total';
      const multiplier = lawsuit.dismissalType === 'justa_causa' ? 1.15 : 0.85;
      indemnificationPaid = Math.round(lawsuit.claimedAmount * multiplier * argument.costPenaltyMultiplier);
      reinstated = claimInfo.riskOfReinstatement > 0 && Math.random() < claimInfo.riskOfReinstatement;
      judgeNotes = reinstated
        ? `Julgo PROCEDENTES os pedidos da reclamatória. Reconheço a arbitrariedade da rescisão e DETERMINO A IMEDIATA REINTEGRAÇÃO de ${lawsuit.employeeName} ao posto de trabalho, sob pena de multa diária, além de indenização no importe de ${formatCurrency(indemnificationPaid)}.`
        : `Julgo PROCEDENTES os pedidos da inicial, condenando a reclamada ao pagamento integral das verbas rescisórias e reparação civil arbitradas em ${formatCurrency(indemnificationPaid)}.`;
    }

    if (indemnificationPaid > 0) {
      dispatch(
        addExpense({
          amount: indemnificationPaid,
          category: 'juridico',
          description: `Sentença Judicial Trabalhista (TRT: ${lawsuit.employeeName})`,
          day: game.time.day,
          month: game.time.month,
        })
      );
    }

    soundEngine.play('lawsuit_gavel');
    dispatch(
      resolveLawsuit({
        lawsuitId,
        verdict: {
          indemnificationPaid,
          reinstated,
          judgeNotes,
          verdictType,
        },
      })
    );

    dispatch(
      updateCourtHearingState({
        phase: 'verdict',
        judgeDialog: judgeNotes,
        selectedDefenseId: argument.id,
        companyDialog: `A defesa sustentou: "${argument.title}" perante a bancada judicial.`,
        claimantDialog: verdictType === 'improcedente'
          ? 'Inconformado com a decisão! Vou recorrer desta sentença aos tribunais superiores!'
          : 'A justiça prevaleceu e a CLT foi respeitada!',
      })
    );
  }, [dispatch, employee.employees, employee.lawsuits, game.time]);

  const handleExecuteCourtVerdict = useCallback((lawsuitId: string) => {
    soundEngine.play('lawsuit_gavel');
    const lawsuit = employee.lawsuits.find((l) => l.id === lawsuitId);
    if (lawsuit?.verdict?.reinstated) {
      dispatch(reinstateEmployee({ lawsuitId }));
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Colaborador Reintegrado por Ordem Judicial!',
          message: `${lawsuit.employeeName} voltou a compor o quadro da empresa por mandado do Juiz do Trabalho. Certifique-se de alocar uma mesa de trabalho!`,
          type: 'warning',
        })
      );
    }

    dispatch(closeCourtHearing());
  }, [dispatch, employee.lawsuits, game.time]);

  const handleSimulateHearing = useCallback((lawsuitId: string) => {
    handleOpenCourtHearing(lawsuitId);
  }, [handleOpenCourtHearing]);

  // Handler de Resposta a Diálogos Narrativos Pré-Formulados
  const handleSelectDialogueChoice = useCallback((choice: DialogueChoice) => {
    const activeDlg = game.activeDialogue;
    if (!activeDlg) return;

    soundEngine.play('bip_click');

    if (
      choice.effects.moraleDelta !== undefined ||
      choice.effects.productivityDelta !== undefined ||
      choice.effects.loyaltyDelta !== undefined ||
      choice.effects.dramaDelta !== undefined ||
      choice.effects.competenceDelta !== undefined
    ) {
      dispatch(
        updateEmployeeStats({
          employeeId: activeDlg.employeeId,
          moraleDelta: choice.effects.moraleDelta,
          productivityDelta: choice.effects.productivityDelta,
          loyaltyDelta: choice.effects.loyaltyDelta,
          dramaDelta: choice.effects.dramaDelta,
          competenceDelta: choice.effects.competenceDelta,
        })
      );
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

  // Handler de Resolução de Eventos Caóticos e Dilemas do Escritório
  const handleResolveOfficeEvent = useCallback(
    (choice: OfficeEventChoice) => {
      const activeEvt = game.activeOfficeEvent;
      if (!activeEvt) return;

      const currentEmployees = reduxStore.getState().employee.employees;
      let isSocialValid = true;
      let actorExists = false;
      let targetExists = false;

      if (activeEvt.socialContext) {
        const { actorEmployeeId, targetEmployeeId } = activeEvt.socialContext;
        actorExists = currentEmployees.some((e) => e.id === actorEmployeeId);
        targetExists = targetEmployeeId
          ? currentEmployees.some((e) => e.id === targetEmployeeId)
          : false;
        isSocialValid = actorExists && (!targetEmployeeId || targetExists);
      }

      soundEngine.play('bip_click');

      if (!activeEvt.socialContext || isSocialValid) {
        // 1. Custos ou Receitas em BoletoCoins
        if (choice.cost && choice.cost > 0) {
          dispatch(
            addExpense({
              amount: choice.cost,
              category: 'outros',
              description: `Dilema: ${activeEvt.title} (${choice.title})`,
              day: game.time.day,
              month: game.time.month,
            })
          );
        } else if (choice.effects.cashDelta) {
          if (choice.effects.cashDelta < 0) {
            dispatch(
              addExpense({
                amount: Math.abs(choice.effects.cashDelta),
                category: 'outros',
                description: `Dilema: ${activeEvt.title} (${choice.title})`,
                day: game.time.day,
                month: game.time.month,
              })
            );
          } else if (choice.effects.cashDelta > 0) {
            dispatch(
              addRevenue({
                amount: choice.effects.cashDelta,
                category: 'outros',
                description: `Dilema: ${activeEvt.title} (${choice.title})`,
                day: game.time.day,
                month: game.time.month,
              })
            );
          }
        }
      }

      // 2. Efeitos direcionados (evento social) ou gerais na equipe
      if (activeEvt.socialContext) {
        const { actorEmployeeId, targetEmployeeId } = activeEvt.socialContext;
        if (isSocialValid) {
          dispatch(
            applySocialEventEffects({
              actorEmployeeId,
              targetEmployeeId: targetExists ? targetEmployeeId : undefined,
              moraleDelta: choice.effects.targetEmployeeMoraleDelta,
              energyDelta: choice.effects.targetEmployeeEnergyDelta,
              productivityDelta: choice.effects.targetEmployeeProductivityDelta,
              dramaDelta: choice.effects.targetEmployeeDramaDelta,
              relationshipScoreDelta: choice.effects.relationshipScoreDelta,
              relationshipKind: choice.effects.relationshipKind,
              thought: `${activeEvt.title}: ${choice.title}`,
            })
          );
        }
      } else if (
        choice.effects.moraleDelta !== undefined ||
        choice.effects.energyDelta !== undefined ||
        choice.effects.productivityDelta !== undefined ||
        choice.effects.dramaDelta !== undefined
      ) {
        dispatch(
          applyTeamWideEffects({
            moraleDelta: choice.effects.moraleDelta,
            energyDelta: choice.effects.energyDelta,
            productivityDelta: choice.effects.productivityDelta,
            dramaDelta: choice.effects.dramaDelta,
          })
        );
      }

      // 3. Efeitos na Empresa (Reputação, Limpeza, Workstations)
      if (choice.effects.reputationDelta) {
        dispatch(updateReputation(choice.effects.reputationDelta));
      }
      if (choice.effects.cleanlinessDelta) {
        dispatch(updateCleanliness(choice.effects.cleanlinessDelta));
      }
      if (choice.effects.breakRandomWorkstation) {
        dispatch(breakRandomWorkstation());
      }
      if (choice.effects.repairWorkstations) {
        dispatch(repairAllWorkstations());
      }

      // 4. Abortar expediente mais cedo (se aplicável)
      if (choice.effects.abortWorkshift) {
        dispatch(setSpeed(0));
      }

      // 5. Registra resolução no histórico e fecha modal
      dispatch(dismissOfficeEvent({ eventId: activeEvt.id, choiceId: choice.id }));

      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: `Decisão Tomada: ${activeEvt.title}`,
          message: `Diretriz adotada: "${choice.title}". ${choice.consequenceSummary}`,
          type: 'info',
        })
      );
    },
    [dispatch, reduxStore, game.activeOfficeEvent, game.time]
  );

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
    processEndOfDayBranches(dispatch, reduxStore.getState());
    const freshState = reduxStore.getState();
    const grossRevenue = freshState.finance.todayRevenue;
    const operatingExpenses = freshState.finance.todayExpenses;
    const netProfit = grossRevenue - operatingExpenses;
    const totalSold = freshState.company.products.reduce((acc, p) => acc + p.soldTotal, 0);
    const totalMorale =
      freshState.employee.employees.length > 0
        ? Math.round(
            freshState.employee.employees.reduce((acc, e) => acc + e.morale, 0) /
              freshState.employee.employees.length
          )
        : 0;
    const incidents = freshState.employee.employees.filter((e) => e.status === 'incident').length;

    const recapData: DayRecapData = {
      day: freshState.game.time.day,
      month: freshState.game.time.month,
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
      employeeRecords: buildEmployeeDayRecords(freshState),
      commercialInquiries: freshState.market.commercialInquiries || [],
      branchRecords: buildBranchDayRecords(freshState),
    };

    dispatch(clearEmployeesAtEndOfDay());
    dispatch(endDay(recapData));
    persistGame();
  }, [dispatch, reduxStore, persistGame]);

  const handleAdvanceToNextDay = useCallback(() => {
    dispatch(advanceToNextDay());
    dispatch(resetDailyCounters());
    dispatch(resetEmployeesForPlanningPhase());
    dispatch(processDailyMarket({ day: game.time.day + 1 }));
    dispatch(advancePatentResearchDay());
    persistGame();
  }, [dispatch, game.time.day, persistGame]);

  const handleReturnToMenu = useCallback(() => {
    persistGame();
    dispatch(setSpeed(0));
    dispatch(setScreenMode('main_menu'));
  }, [dispatch, persistGame]);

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

  const handleBuyStock = useCallback((companyId: string, shares: number, price: number) => {
    const totalCost = shares * price;
    if (finance.cash < totalCost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(totalCost)} para comprar ${shares} ações.`,
          type: 'danger',
        })
      );
      return;
    }

    const comp = market.competitors.find((c) => c.id === companyId);
    const compName = comp ? comp.name : companyId;

    dispatch(
      addExpense({
        amount: totalCost,
        category: 'outros',
        description: `Compra de ${shares}x ações da ${compName}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(buyStock({ companyId, shares, price }));
    soundEngine.play('bip_click');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Ordem de Compra Executada',
        message: `Adquiridas ${shares} ações de ${compName} por ${formatCurrency(totalCost)}.`,
        type: 'success',
      })
    );
    persistGame();
  }, [finance.cash, game.time, market.competitors, dispatch, persistGame]);

  const handleSellStock = useCallback((companyId: string, shares: number, price: number) => {
    const totalRevenue = shares * price;
    const comp = market.competitors.find((c) => c.id === companyId);
    const compName = comp ? comp.name : companyId;

    dispatch(
      addRevenue({
        amount: totalRevenue,
        category: 'vendas',
        description: `Venda de ${shares}x ações da ${compName}`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(sellStock({ companyId, shares, price }));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Ordem de Venda Executada',
        message: `Vendidas ${shares} ações de ${compName} por ${formatCurrency(totalRevenue)}.`,
        type: 'info',
      })
    );
    persistGame();
  }, [game.time, market.competitors, dispatch, persistGame]);

  const handleSignConsultingContract = useCallback((companyId: string, employeeId: string, employeeName: string) => {
    const current = reduxStore.getState();
    const isBranchManager = (current.company.branches || []).some(
      (b) => b.managerEmployeeId === employeeId
    );
    if (isBranchManager) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Alocação Bloqueada',
          message: `${employeeName} já está gerenciando uma filial regional e não pode atuar em consultoria externa simultaneamente.`,
          type: 'danger',
        })
      );
      return;
    }

    const comp = market.competitors.find((c) => c.id === companyId);
    if (!comp || !comp.consultingDemand) return;

    dispatch(signConsultingContract({ companyId, employeeId, employeeName }));

    dispatch(
      updateEmployeeStats({
        employeeId,
        moraleDelta: 10,
        loyaltyDelta: 5,
      })
    );

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Contrato de Consultoria Firmado!',
        message: `${employeeName} foi alocado(a) como consultor(a) para atender a ${comp.name}. Faturamento diário: ${formatCurrency(comp.consultingDemand.dailyPayment)}.`,
        type: 'success',
      })
    );
    persistGame();
  }, [market.competitors, game.time, dispatch, reduxStore, persistGame]);

  const handleCancelConsultingContract = useCallback((contractId: string) => {
    dispatch(cancelConsultingContract({ contractId }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Consultoria Rescindida',
        message: 'O contrato de consultoria foi cancelado e o colaborador retornou ao escritório.',
        type: 'info',
      })
    );
    persistGame();
  }, [game.time, dispatch, persistGame]);

  const handleOpenNewspaper = useCallback(() => {
    dispatch(openNewspaperModal());
  }, [dispatch]);

  const handleCloseNewspaper = useCallback(() => {
    dispatch(closeNewspaperModal());
  }, [dispatch]);

  const handleBidPublicTender = useCallback((tenderId: string) => {
    const tender = market.tenders.find((t) => t.id === tenderId);
    if (!tender) return;

    if (company.reputation < tender.requiredReputation) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Reputação Insuficiente',
          message: `O edital exige ao menos ${tender.requiredReputation} de reputação corporativa.`,
          type: 'danger',
        })
      );
      return;
    }

    if (employee.employees.length < tender.minTeamSize) {
      soundEngine.play('error_buzzer');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Equipe Insuficiente',
          message: `O edital exige equipe mínima de ${tender.minTeamSize} colaboradores.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(bidPublicTender({ tenderId }));
    soundEngine.play('ka_ching');
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Licitação Homologada e Contrato Assinado!',
        message: `Contrato público firmado com ${tender.city} (${tender.title}). Faturamento: +${formatCurrency(tender.dailyRevenue)}/dia!`,
        type: 'success',
      })
    );
    persistGame();
  }, [market.tenders, company.reputation, employee.employees.length, game.time, dispatch, persistGame]);

  const handleCancelPublicTender = useCallback((tenderId: string) => {
    const tender = market.activeTenders.find((t) => t.id === tenderId);
    if (!tender) return;

    if (tender.penaltyForFailure > 0) {
      dispatch(
        addExpense({
          amount: tender.penaltyForFailure,
          category: 'outros',
          description: `Multa por rescisão unilateral de contrato público (${tender.city})`,
          day: game.time.day,
          month: game.time.month,
        })
      );
    }

    dispatch(cancelPublicTender({ tenderId }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Contrato Público Rescindido',
        message: `O contrato administrativo com ${tender.city} foi rescindido com aplicação de penalidade.`,
        type: 'warning',
      })
    );
    persistGame();
  }, [market.activeTenders, game.time, dispatch, persistGame]);

  const handleAcceptInquiry = useCallback((inquiry: CommercialInquiry) => {
    // Early return se a proposta já foi aceita (prevenção contra glitch de dinheiro infinito)
    if (inquiry.status === 'accepted') return;
    const currentInq = market.commercialInquiries?.find((i) => i.id === inquiry.id);
    if (currentInq && currentInq.status === 'accepted') return;

    if (inquiry.quantityRequested > 1) {
      const totalStock = company.products.reduce((acc, p) => acc + p.stock, 0);
      const hasProductionStaff = employee.employees.some(
        (e) => (e.department === 'Producao' || e.department === 'TI' || e.delegatedRole === 'production_supervisor') && e.status !== 'absent'
      );

      if (totalStock < inquiry.quantityRequested && !hasProductionStaff) {
        soundEngine.play('error_buzzer');
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Capacidade ou Estoque Insuficiente',
            message: `Esta proposta da ${inquiry.clientName} exige a entrega de ${inquiry.quantityRequested} unidades. Você possui apenas ${totalStock} em estoque e nenhuma equipe de produção ativa para fabricar!`,
            type: 'danger',
          })
        );
        return;
      }

      // Se possui estoque para entregar, deduzimos as unidades do produto
      let remaining = inquiry.quantityRequested;
      for (const p of company.products) {
        if (p.stock > 0 && remaining > 0) {
          const take = Math.min(p.stock, remaining);
          dispatch(recordSale({ productId: p.id, quantity: take }));
          remaining -= take;
        }
      }
    }

    dispatch(acceptCommercialInquiry({ inquiryId: inquiry.id }));
    dispatch(updateRecapInquiryStatus({ inquiryId: inquiry.id, status: 'accepted' }));
    dispatch(
      addRevenue({
        amount: inquiry.totalValue,
        category: 'vendas',
        description: `Contrato comercial aceito: ${inquiry.clientName} (${inquiry.productOrService})`,
        day: game.time.day,
        month: game.time.month,
      })
    );
    soundEngine.play('ka_ching');

    if (inquiry.isInvestigated) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: '⚠️ Contrato de Alto Risco Assinado',
          message: `Você aceitou a proposta da ${inquiry.clientName}. O pagamento de ${formatCurrency(inquiry.totalValue)} caiu no caixa, mas fique atento aos riscos de auditoria fiscal e inadimplência!`,
          type: 'warning',
        })
      );
    } else {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Proposta Comercial Fechada',
          message: `Contrato assinado com ${inquiry.clientName} por ${formatCurrency(inquiry.totalValue)}.`,
          type: 'success',
        })
      );
    }
    persistGame();
  }, [game.time, dispatch, company.products, employee.employees, market.commercialInquiries, persistGame]);

  const handleRejectInquiry = useCallback((inquiryId: string) => {
    dispatch(rejectCommercialInquiry({ inquiryId }));
    dispatch(updateRecapInquiryStatus({ inquiryId, status: 'rejected' }));
    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: 'Proposta Recusada',
        message: 'A sondagem comercial foi recusada pela Presidência.',
        type: 'info',
      })
    );
    persistGame();
  }, [game.time, dispatch, persistGame]);

  // Handlers de M&A, Takeover Hostil e Espionagem Corporativa
  const handleTakeoverAsSubsidiary = useCallback((companyId: string, appointedLeaderId?: string | null) => {
    const comp = market.competitors.find((c) => c.id === companyId);
    if (!comp) return;

    dispatch(takeoverAsSubsidiary({ companyId, appointedLeaderId }));
    dispatch(updateReputation(15));

    if (appointedLeaderId) {
      dispatch(
        updateEmployeeStats({
          employeeId: appointedLeaderId,
          moraleDelta: 25,
          loyaltyDelta: 15,
        })
      );
    }

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '👑 Holding Expandida: Subsidiária Integrada!',
        message: `${comp.name} agora é uma subsidiária operacional controlada pela sua holding! Lucros de ${formatCurrency(comp.subsidiaryProfitDaily)}/dia serão repassados ao caixa todo fim de expediente.`,
        type: 'success',
      })
    );
    persistGame();
  }, [market.competitors, game.time, dispatch, reduxStore, persistGame]);

  const handleMergeCompetitor = useCallback((companyId: string) => {
    const comp = market.competitors.find((c) => c.id === companyId);
    if (!comp) return;

    dispatch(mergeCompetitor({ companyId }));
    dispatch(updateReputation(20));

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '⚡ Fusão & Absorção de Mercado Realizada!',
        message: `A carteira corporativa de ${comp.name} foi incorporada. Sua demanda de vendas aumentou permanentemente em +30% e a marca rival foi absorvida!`,
        type: 'success',
      })
    );
    persistGame();
  }, [market.competitors, game.time, dispatch, reduxStore, persistGame]);

  const handleLiquidateCompetitor = useCallback((companyId: string) => {
    const comp = market.competitors.find((c) => c.id === companyId);
    if (!comp) return;

    const liquidationCash = Math.round(comp.valuation * 0.8);

    dispatch(
      addRevenue({
        amount: liquidationCash,
        category: 'outros',
        description: `Liquidação Hostil de Ativos (M&A: ${comp.name})`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(liquidateCompetitorAssets({ companyId }));
    dispatch(updateReputation(-15));

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '💀 Ativos Liquidados & Canibalizados!',
        message: `Você embolsou ${formatCurrency(liquidationCash)} com a venda imediata dos maquinários e patentes de ${comp.name}. A comunidade de negócios reprovou a postura predatória (-15 reputação).`,
        type: 'warning',
      })
    );
    persistGame();
  }, [market.competitors, game.time, dispatch, reduxStore, persistGame]);

  const handleBuyEspionageReport = useCallback((companyId: string) => {
    const comp = market.competitors.find((c) => c.id === companyId);
    if (!comp) return;

    const report = generateCorporateEspionageReport(comp, game.time.day);

    if (finance.cash < report.cost) {
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Saldo Insuficiente',
          message: `Você precisa de ${formatCurrency(report.cost)} para contratar espionagem corporativa sobre ${comp.name}.`,
          type: 'danger',
        })
      );
      return;
    }

    dispatch(
      addExpense({
        amount: report.cost,
        category: 'outros',
        description: `Contratação de Espionagem Corporativa (${comp.name})`,
        day: game.time.day,
        month: game.time.month,
      })
    );

    dispatch(buyEspionageReport(report));

    dispatch(
      addNotification({
        time: { day: game.time.day, hour: game.time.hour },
        title: '🕵️‍♂️ Dossiê Confidencial Obtido!',
        message: `Informação privilegiada obtida sobre ${comp.name}. Acesse a aba M&A para conferir a previsão antecipada da Gazeta dos Negócios!`,
        type: 'info',
      })
    );
    persistGame();
  }, [market.competitors, finance.cash, game.time, dispatch, persistGame]);

  const todayRealDate = getTodayRealDateString();
  useEffect(() => {
    dispatch(syncDailyRealQuests({ realDate: todayRealDate }));
  }, [dispatch, todayRealDate]);

  const handleClaimQuestReward = useCallback(
    (questId: string) => {
      dispatch(claimQuestReward({ questId }));
      soundEngine.play('level_up_fanfare');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Recompensa Resgatada',
          message: 'XP creditado com sucesso! Sua empresa e seu Presidente avançaram de nível.',
          type: 'success',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleUnlockPresidentSkill = useCallback(
    (skillId: PresidentSkillId) => {
      dispatch(unlockPresidentSkill(skillId));
      soundEngine.play('level_up_fanfare');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Habilidade Executiva Desbloqueada',
          message: 'Nova competência de liderança ativa no jogo!',
          type: 'success',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleSetPresidentProLabore = useCallback(
    (monthlyAmount: number) => {
      dispatch(setPresidentProLabore(monthlyAmount));
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Pró-Labore Atualizado',
          message: `Nova retirada mensal definida em ${formatCurrency(monthlyAmount)}.`,
          type: 'info',
        })
      );
    },
    [dispatch, game.time]
  );

  const handleBuyPersonalAsset = useCallback(
    (assetId: PersonalAssetId, price: number, usePjCash?: boolean) => {
      if (usePjCash) {
        if (finance.cash < price) {
          soundEngine.play('error_buzzer');
          dispatch(
            addNotification({
              time: { day: game.time.day, hour: game.time.hour },
              title: 'Caixa da Empresa Insuficiente',
              message: `O caixa da PJ não possui ${formatCurrency(price)} para bancar este item pessoal do Presidente!`,
              type: 'danger',
            })
          );
          return;
        }
        dispatch(
          addExpense({
            amount: price,
            category: 'outros',
            description: 'Retirada Não Operacional: Compra de bem pessoal com caixa PJ',
            day: game.time.day,
            month: game.time.month,
          })
        );
        dispatch(buyPersonalAsset({ assetId, price, usePjCash: true }));
        dispatch(applyTeamWideEffects({ moraleDelta: -15 }));
        soundEngine.play('ka_ching');
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Gasto Pessoal com Caixa da PJ!',
            message: 'Você usou o caixa da empresa para comprar um item pessoal. A equipe percebeu a confusão patrimonial (-15 Moral coletiva)!',
            type: 'warning',
          })
        );
      } else {
        dispatch(buyPersonalAsset({ assetId, price }));
        soundEngine.play('ka_ching');
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Patrimônio Pessoal Adquirido',
            message: 'Novo item de luxo adquirido para o Presidente com recursos particulares!',
            type: 'success',
          })
        );
      }
      persistGame();
    },
    [dispatch, game.time, finance.cash, persistGame]
  );

  const handleLaunchMarketingCampaign = useCallback(
    (campaign: MarketingCampaignOption, delegatedLeaderId?: string | null) => {
      if (finance.cash < campaign.cost) {
        soundEngine.play('error_buzzer');
        dispatch(
          addNotification({
            time: { day: game.time.day, hour: game.time.hour },
            title: 'Saldo Insuficiente',
            message: `Você precisa de ${formatCurrency(campaign.cost)} para veicular esta campanha de marketing.`,
            type: 'danger',
          })
        );
        return;
      }

      dispatch(
        addExpense({
          amount: campaign.cost,
          category: 'outros',
          description: `Investimento em Marketing: ${campaign.name}`,
          day: game.time.day,
          month: game.time.month,
        })
      );

      dispatch(launchMarketingCampaign({ campaign, delegatedLeaderId }));
      soundEngine.play('ka_ching');
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Campanha Publicitária Lançada',
          message: `Veiculação de "${campaign.name}" iniciada por ${campaign.durationDays} dias úteis (+${campaign.salesBoostPercent}% de vendas)!`,
          type: 'success',
        })
      );
    },
    [dispatch, finance.cash, game.time]
  );

  const handleDelegateMarketing = useCallback(
    (leaderId: string | null) => {
      dispatch(delegateMarketing(leaderId));
      dispatch(
        addNotification({
          time: { day: game.time.day, hour: game.time.hour },
          title: 'Gestão de Marketing Atualizada',
          message: leaderId ? 'Líder alocado para supervisionar o marketing.' : 'Presidente reassumiu a gestão manual do marketing.',
          type: 'info',
        })
      );
    },
    [dispatch, game.time]
  );

  return {
    game,
    company,
    finance,
    employee,
    market,
    handleBuyStock,
    handleSellStock,
    handleSignConsultingContract,
    handleCancelConsultingContract,
    handleBidPublicTender,
    handleCancelPublicTender,
    handleAcceptInquiry,
    handleRejectInquiry,
    handleOpenNewspaper,
    handleCloseNewspaper,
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
    isBuyWorkstationModalOpen,
    handleCloseBuyDesk,
    handleConfirmBuyWorkstation,
    handleReplenishCandidates,
    handleRepairDesk,
    handleHire,
    handleFire,
    handlePromote,
    handleProduceBatch,
    handleBuyRawMaterials,
    handleSetSelectedSupplier,
    handleSetITSupportService,
    handleSetITSupportOption,
    handleUpdateProductPrice,
    handleAddNewProduct,
    handleSetEmployeeDelegatedRole,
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
    todayRealDate,
    handleClaimQuestReward,
    handleUnlockPresidentSkill,
    handleSetPresidentProLabore,
    handleBuyPersonalAsset,
    handleLaunchMarketingCampaign,
    handleDelegateMarketing,
    handleResolveOfficeEvent,
    handleOpenCourtHearing,
    handleCloseCourtHearing,
    handleProposeSettlement,
    handleRejectSettlementAndGoToDefense,
    handleSelectDefenseArgument,
    handleExecuteCourtVerdict,
    isSatisfactionSurveyModalOpen,
    handleOpenSatisfactionSurvey,
    handleCloseSatisfactionSurvey,
    handleRunNewSatisfactionSurvey,
    handleRetaliateFireEmployee,
    handleCynicalTransfer,
    handleStartPatentResearch,
    handleRegisterPatentINPI,
    handleTakeoverAsSubsidiary,
    handleMergeCompetitor,
    handleLiquidateCompetitor,
    handleBuyEspionageReport,
    ...branchManagement,
  };
};
