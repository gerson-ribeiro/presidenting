import { useState, useMemo } from 'react';
import { useAppDispatch } from '@/Core/Hooks/useRedux';
import { setupNewCompany } from '@/Core/Redux/slices/companySlice';
import { setInitialFinance } from '@/Core/Redux/slices/financeSlice';
import { setInitialEmployees } from '@/Core/Redux/slices/employeeSlice';
import { setScreenMode, advanceToNextDay, setGameDifficulty } from '@/Core/Redux/slices/gameSlice';
import { GameStorage } from '@/GameEngine/GameStorage';
import { store } from '@/Core/Redux/store';
import type {
  OfficeBuildingOption,
  SalesChannel,
  Product,
  Employee,
  Workstation,
  PresidentCustomization,
  ComputerDeviceType,
  OperatingSystemType,
  GameDifficulty,
  ComputerConfig,
} from '@/Shared/Types';

import { OFFICE_CATALOG } from '@/Shared/Constants/officeCatalog';
import {
  COMPUTER_PRESETS,
  CUSTOM_DESKTOP_TIERS,
  OS_OPTIONS,
  BASE_DESK_FURNITURE_COST,
} from '@/Shared/Constants/hardwareCatalog';
import { CANDIDATE_TALENT_POOL } from '@/Shared/Constants/candidatePool';
import { DIFFICULTY_OPTIONS, type DifficultyOption } from '@/Shared/Constants/difficultyCatalog';

export const OFFICE_OPTIONS: OfficeBuildingOption[] = OFFICE_CATALOG;

export const AVAILABLE_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Canecas Corporativas',
    category: 'Brindes',
    difficulty: 'facil',
    productionCost: 12.0,
    salePrice: 20.0,
    demandRate: 35,
    stock: 50,
    soldTotal: 0,
  },
  {
    id: 'prod-2',
    name: 'Mochila Executiva Pixel',
    category: 'Acessórios',
    difficulty: 'medio',
    productionCost: 75.0,
    salePrice: 150.0,
    demandRate: 18,
    stock: 20,
    soldTotal: 0,
  },
  {
    id: 'prod-3',
    name: 'Cadeira Ergonômica Presidente',
    category: 'Mobiliário',
    difficulty: 'dificil',
    productionCost: 450.0,
    salePrice: 1150.0,
    demandRate: 6,
    stock: 5,
    soldTotal: 0,
  },
];

export const INITIAL_CANDIDATES: Employee[] = CANDIDATE_TALENT_POOL;

export const useNewGameWizard = () => {
  const dispatch = useAppDispatch();

  // Wizard Step (1 to 7)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: President Customization
  const [president, setPresident] = useState<PresidentCustomization>({
    name: 'Dr. Roberto Albuquerque',
    skinToneIndex: 1,
    hairColorIndex: 0,
    hairStyle: 'executive',
    facialHair: 'none',
    suitColorIndex: 1,
    tieColorIndex: 0,
    glasses: 'none',
    mood: 'normal',
  });

  // Step 2: Game Difficulty & Line of Credit
  const [selectedDifficultyId, setSelectedDifficultyId] = useState<GameDifficulty>('normal');

  // Step 3: Company Name & Office
  const [companyName, setCompanyName] = useState<string>('Minha Empresa S/A');
  const [selectedOffice, setSelectedOffice] = useState<OfficeBuildingOption>(
    OFFICE_CATALOG.find((o) => o.id === 'office-centro') || OFFICE_CATALOG[0]
  );

  // Step 4: Products & Sales Channel
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(['prod-1', 'prod-2']);
  const [salesChannel, setSalesChannel] = useState<SalesChannel>('online');

  // Step 5: Desks & Individual Workstation Configurations
  const [desksToBuy, setDesksToBuy] = useState<number>(2);
  const [activeDeskIndex, setActiveDeskIndex] = useState<number>(0);

  // Individual desk configs list
  const [deskConfigs, setDeskConfigs] = useState<ComputerConfig[]>([
    { ...COMPUTER_PRESETS[0] },
    { ...COMPUTER_PRESETS[0] },
  ]);

  // Editor states for active desk
  const [isCustomHardware, setIsCustomHardware] = useState<boolean>(false);
  const [customDeviceType, setCustomDeviceType] = useState<ComputerDeviceType>('desktop');
  const [customTierId, setCustomTierId] = useState<string>('tier-entry');
  const [customOs, setCustomOs] = useState<OperatingSystemType>('Linux');
  const [customRamGb, setCustomRamGb] = useState<number>(4);
  const [customStorage, setCustomStorage] = useState<string>('SSD 120GB');

  // Step 6: Candidate Filters & Selection
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>(['emp-init-1', 'cand-prod-1']);
  const [candidateRoleFilter, setCandidateRoleFilter] = useState<string>('all');
  const [candidateExpFilter, setCandidateExpFilter] = useState<string>('all');
  const [candidateDeptFilter, setCandidateDeptFilter] = useState<string>('all');

  // Modal de Capacidade de Mesas Insuficiente
  const [isInsufficientDesksModalOpen, setIsInsufficientDesksModalOpen] = useState<boolean>(false);

  const handleSetDesksToBuy = (nextDeskCount: number) => {
    const normalizedDeskCount = Math.max(1, nextDeskCount);
    setDesksToBuy(normalizedDeskCount);
    setDeskConfigs((prev) => {
      if (prev.length === normalizedDeskCount) return prev;
      if (normalizedDeskCount > prev.length) {
        const next = [...prev];
        while (next.length < normalizedDeskCount) {
          next.push({ ...COMPUTER_PRESETS[0] });
        }
        return next;
      }
      return prev.slice(0, normalizedDeskCount);
    });
    setActiveDeskIndex((prev) => Math.min(prev, normalizedDeskCount - 1));
  };

  // Selected Difficulty Object
  const selectedDifficulty: DifficultyOption = useMemo(() => {
    return DIFFICULTY_OPTIONS.find((d) => d.id === selectedDifficultyId) || DIFFICULTY_OPTIONS[0];
  }, [selectedDifficultyId]);

  // Custom hardware calculations for editor
  const selectedCustomTier = useMemo(() => {
    return CUSTOM_DESKTOP_TIERS.find((t) => t.id === customTierId) || CUSTOM_DESKTOP_TIERS[0];
  }, [customTierId]);

  const customComputerCost = useMemo(() => {
    const osObj = OS_OPTIONS.find((o) => o.id === customOs);
    const osCost = osObj ? osObj.licenseCost : 0;
    const ramExtra = customRamGb > selectedCustomTier.baseRamGb ? (customRamGb - selectedCustomTier.baseRamGb) * 25 : 0;
    const deviceExtra = customDeviceType === 'notebook' ? 300 : 0;
    return selectedCustomTier.hardwareCost + osCost + ramExtra + deviceExtra;
  }, [selectedCustomTier, customOs, customRamGb, customDeviceType]);

  // Current active desk config
  const activeDeskConfig = useMemo<ComputerConfig>(() => {
    return deskConfigs[activeDeskIndex] || COMPUTER_PRESETS[0];
  }, [deskConfigs, activeDeskIndex]);

  // Handlers for individual desk configuration
  const handleSelectPresetForActiveDesk = (presetId: string) => {
    const preset = COMPUTER_PRESETS.find((p) => p.id === presetId) || COMPUTER_PRESETS[0];
    setIsCustomHardware(false);
    setDeskConfigs((prev) => {
      const next = [...prev];
      next[activeDeskIndex] = { ...preset };
      return next;
    });
  };

  const handleApplyCustomToActiveDesk = () => {
    const newConfig: ComputerConfig = {
      deviceType: customDeviceType,
      modelName: customDeviceType === 'notebook' ? `Notebook Customizado (${customOs})` : `PC Customizado (${customOs})`,
      os: customOs,
      cpu: selectedCustomTier.cpu,
      ramGb: customRamGb,
      storage: customStorage,
      hardwareCost: selectedCustomTier.hardwareCost,
      osCost: OS_OPTIONS.find((o) => o.id === customOs)?.licenseCost || 0,
      totalCost: customComputerCost,
      description: `Configuração personalizada com ${selectedCustomTier.name} e ${customOs}.`,
      tier: selectedCustomTier.tier,
      isPreset: false,
    };
    setDeskConfigs((prev) => {
      const next = [...prev];
      next[activeDeskIndex] = newConfig;
      return next;
    });
  };

  const handleApplyActiveConfigToAll = () => {
    const current = deskConfigs[activeDeskIndex] || COMPUTER_PRESETS[0];
    setDeskConfigs(Array(desksToBuy).fill({ ...current }));
  };

  // Costs calculation
  const STARTING_LOAN = selectedDifficulty.startingLoan;
  const deskFurnitureCost = BASE_DESK_FURNITURE_COST; // R$ 450
  const desksCost = useMemo(() => {
    return deskConfigs.slice(0, desksToBuy).reduce((sum, cfg) => sum + (deskFurnitureCost + cfg.totalCost), 0);
  }, [deskConfigs, desksToBuy, deskFurnitureCost]);

  const depositCost = selectedOffice.initialDeposit;
  const totalUpfrontCost = depositCost + desksCost;
  const remainingCash = STARTING_LOAN - totalUpfrontCost;

  // Active desk unit cost
  const workstationUnitCost = deskFurnitureCost + activeDeskConfig.totalCost;
  const computerUnitCost = activeDeskConfig.totalCost;

  // Filtered Candidates
  const filteredCandidates = useMemo(() => {
    return INITIAL_CANDIDATES.filter((cand) => {
      if (candidateRoleFilter !== 'all' && cand.role !== candidateRoleFilter) return false;
      if (candidateExpFilter !== 'all' && cand.experienceLevel !== candidateExpFilter) return false;
      if (candidateDeptFilter !== 'all' && cand.department !== candidateDeptFilter) return false;
      return true;
    });
  }, [candidateRoleFilter, candidateExpFilter, candidateDeptFilter]);

  // Reatividade de Expressão do Avatar do Presidente
  const currentPresidentMood = useMemo<NonNullable<PresidentCustomization['mood']>>(() => {
    if (isInsufficientDesksModalOpen) return 'stressed';
    if (currentStep === 1) return president.mood || 'normal';
    if (currentStep === 2) {
      if (selectedDifficultyId === 'musk_must_die') return 'stressed';
      if (selectedDifficultyId === 'normal') return 'happy';
      return 'normal';
    }
    if (currentStep === 3) {
      if (selectedOffice.id === 'office-paulista') return 'happy';
      if (selectedOffice.id === 'office-garagem') return 'stressed';
      return 'normal';
    }
    if (currentStep === 4) {
      return selectedProductIds.length >= 2 ? 'happy' : 'normal';
    }
    if (currentStep === 5) {
      return remainingCash < STARTING_LOAN * 0.35 ? 'stressed' : 'normal';
    }
    if (currentStep === 6) {
      return selectedCandidateIds.length === desksToBuy ? 'happy' : 'normal';
    }
    if (currentStep === 7) {
      return 'happy';
    }
    return 'normal';
  }, [
    currentStep,
    isInsufficientDesksModalOpen,
    president.mood,
    selectedDifficultyId,
    selectedOffice.id,
    selectedProductIds.length,
    remainingCash,
    STARTING_LOAN,
    selectedCandidateIds.length,
    desksToBuy,
  ]);

  // Handlers
  const updatePresidentField = <K extends keyof PresidentCustomization>(
    field: K,
    value: PresidentCustomization[K]
  ) => {
    setPresident((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleProduct = (id: string) => {
    setSelectedProductIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter((p) => p !== id);
      }
      return [...prev, id];
    });
  };

  const handleToggleCandidate = (id: string) => {
    setSelectedCandidateIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter((c) => c !== id);
      }
      if (prev.length >= desksToBuy) {
        setIsInsufficientDesksModalOpen(true);
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCloseInsufficientModal = () => {
    setIsInsufficientDesksModalOpen(false);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!president.name.trim()) {
        alert('Por favor, informe o nome do Presidente.');
        return;
      }
    }
    if (currentStep === 3) {
      if (!companyName.trim()) {
        alert('Por favor, informe a Razão Social da empresa.');
        return;
      }
      if (desksToBuy > selectedOffice.baseDesks) {
        handleSetDesksToBuy(selectedOffice.baseDesks);
      }
    }
    if (currentStep === 5) {
      if (selectedCandidateIds.length > desksToBuy) {
        setSelectedCandidateIds(selectedCandidateIds.slice(0, desksToBuy));
      }
    }
    setCurrentStep((prev) => Math.min(7, prev + 1));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleCancel = () => {
    dispatch(setScreenMode('main_menu'));
  };

  const handleGrandOpening = () => {
    // 1. Build Workstations with individual computer configurations
    const workstations: Workstation[] = [];
    for (let i = 0; i < desksToBuy; i++) {
      const config = deskConfigs[i] || COMPUTER_PRESETS[0];
      workstations.push({
        id: `desk-${i + 1}`,
        roomName: 'Operações',
        name: `Estação Operacional ${(i + 1).toString().padStart(2, '0')}`,
        assignedEmployeeId: null,
        isBroken: false,
        qualityLevel: 1,
        computerType: config.deviceType,
        computerModel: config.modelName,
        os: config.os,
        cpu: config.cpu,
        ramGb: config.ramGb,
        storage: config.storage,
        computerCost: config.totalCost,
      });
    }

    // 2. Build Employees and assign to desks
    const hiredEmployees: Employee[] = INITIAL_CANDIDATES.filter((c) =>
      selectedCandidateIds.includes(c.id)
    ).map((emp, idx) => {
      const assignedDesk = workstations[idx];
      if (assignedDesk) {
        assignedDesk.assignedEmployeeId = emp.id;
      }
      return {
        ...emp,
        status: 'not_arrived',
        currentThought: 'Aguardando o início do expediente para começar a produzir.',
        workstationId: assignedDesk ? assignedDesk.id : null,
        hiredAtDay: 1,
      };
    });

    // 3. Products
    const chosenProducts = AVAILABLE_PRODUCTS.filter((p) =>
      selectedProductIds.includes(p.id)
    );

    // 4. Set Difficulty and Tax Rate in GameState
    dispatch(
      setGameDifficulty({
        difficulty: selectedDifficulty.id,
        taxRate: selectedDifficulty.taxRate,
      })
    );

    // 5. Setup Company
    dispatch(
      setupNewCompany({
        name: companyName,
        president: {
          ...president,
          mood: 'happy',
        },
        officeBuilding: selectedOffice,
        salesChannel,
        workstations,
        products: chosenProducts,
      })
    );

    // 6. Setup Finance according to Difficulty parameters
    dispatch(
      setInitialFinance({
        startingCash: STARTING_LOAN - desksCost,
        monthlyRent: selectedOffice.monthlyRent,
        initialDeposit: depositCost,
        startingLoan: selectedDifficulty.startingLoan,
        monthlyInstallment: selectedDifficulty.monthlyInstallment,
        totalDebt: selectedDifficulty.totalDebt,
        remainingInstallments: selectedDifficulty.installments,
        interestRateMonthly: selectedDifficulty.monthlyInterestRate,
      })
    );

    // 7. Setup Employees
    dispatch(setInitialEmployees(hiredEmployees));

    // 8. Advance time & switch to dashboard
    dispatch(advanceToNextDay());
    dispatch(setScreenMode('game_dashboard'));

    try {
      const state = store.getState();
      GameStorage.save({
        game: state.game,
        company: state.company,
        finance: state.finance,
        employees: state.employee,
        market: state.market,
      });
    } catch (e) {
      console.error('Falha ao salvar estado inicial do jogo:', e);
    }
  };

  return {
    currentStep,
    president,
    updatePresidentField,
    currentPresidentMood,
    selectedDifficultyId,
    setSelectedDifficultyId,
    selectedDifficulty,
    companyName,
    setCompanyName,
    selectedOffice,
    setSelectedOffice,
    selectedProductIds,
    handleToggleProduct,
    salesChannel,
    setSalesChannel,
    desksToBuy,
    handleSetDesksToBuy,
    activeDeskIndex,
    setActiveDeskIndex,
    deskConfigs,
    activeDeskConfig,
    handleSelectPresetForActiveDesk,
    handleApplyCustomToActiveDesk,
    handleApplyActiveConfigToAll,
    isCustomHardware,
    setIsCustomHardware,
    customDeviceType,
    setCustomDeviceType,
    customTierId,
    setCustomTierId,
    customOs,
    setCustomOs,
    customRamGb,
    setCustomRamGb,
    customStorage,
    setCustomStorage,
    selectedCustomTier,
    workstationUnitCost,
    deskFurnitureCost,
    computerUnitCost,
    selectedCandidateIds,
    handleToggleCandidate,
    candidateRoleFilter,
    setCandidateRoleFilter,
    candidateExpFilter,
    setCandidateExpFilter,
    candidateDeptFilter,
    setCandidateDeptFilter,
    filteredCandidates,
    isInsufficientDesksModalOpen,
    handleCloseInsufficientModal,
    depositCost,
    desksCost,
    remainingCash,
    startingLoan: STARTING_LOAN,
    handleNextStep,
    handlePrevStep,
    handleCancel,
    handleGrandOpening,
  };
};
