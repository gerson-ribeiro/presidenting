import { useState, useMemo } from 'react';
import { useAppDispatch } from '@/Core/Hooks/useRedux';
import { setupNewCompany } from '@/Core/Redux/slices/companySlice';
import { setInitialFinance } from '@/Core/Redux/slices/financeSlice';
import { setInitialEmployees } from '@/Core/Redux/slices/employeeSlice';
import { setScreenMode, advanceToNextDay } from '@/Core/Redux/slices/gameSlice';
import type {
  OfficeBuildingOption,
  SalesChannel,
  Product,
  Employee,
  Workstation,
  PresidentCustomization,
} from '@/Shared/Types';

export const OFFICE_OPTIONS: OfficeBuildingOption[] = [
  {
    id: 'office-garagem',
    name: 'Garagem Suburbana',
    description: 'Espaço improvisado de baixo custo. Ideal para economizar cada centavo no início.',
    monthlyRent: 900,
    maxDesks: 3,
    initialDeposit: 900,
    prestigeLevel: 1,
    perks: ['Aluguel mais barato do mercado', 'Sem condomínio comercial', 'Capacidade modesta (3 mesas)'],
  },
  {
    id: 'office-centro',
    name: 'Sala Comercial no Centro',
    description: 'Conjunto executivo com portaria, ótima infraestrutura e fácil acesso para transporte público.',
    monthlyRent: 2500,
    maxDesks: 6,
    initialDeposit: 2500,
    prestigeLevel: 2,
    perks: ['Equilíbrio entre custo e visibilidade', 'Excelente para atrair candidatos', 'Suporta até 6 mesas'],
  },
  {
    id: 'office-paulista',
    name: 'Andar Corporativo na Av. Paulista',
    description: 'Endereço prestigiado com vista panorâmica, ar condicionado central e recepção bilíngue.',
    monthlyRent: 6000,
    maxDesks: 12,
    initialDeposit: 6000,
    prestigeLevel: 3,
    perks: ['+10 de moral contínua para a equipe', 'Máxima atração de clientes executivos', 'Suporta até 12 mesas'],
  },
];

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

export const INITIAL_CANDIDATES: Employee[] = [
  {
    id: 'emp-init-1',
    name: 'Roberto Silva',
    avatarSeed: 104,
    role: 'auxiliar',
    department: 'Producao',
    salary: 1850.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 85,
    energy: 95,
    productivity: 75,
    skills: { competence: 65, loyalty: 82, drama: 20, initiative: 40 },
    status: 'working',
    currentThought: 'Pronto para dar o sangue na fábrica!',
    hiredAtDay: 1,
    relationshipIds: {},
  },
  {
    id: 'emp-init-2',
    name: 'Juliana Costa',
    avatarSeed: 218,
    role: 'assistente',
    department: 'Vendas',
    salary: 2200.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 90,
    energy: 90,
    productivity: 82,
    skills: { competence: 75, loyalty: 85, drama: 30, initiative: 65 },
    status: 'working',
    currentThought: 'Lista telefônica na mão, clientes na mira.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
  {
    id: 'emp-init-3',
    name: 'Carlos Mendes',
    avatarSeed: 342,
    role: 'analista',
    department: 'Vendas',
    salary: 3100.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 80,
    energy: 88,
    productivity: 85,
    skills: { competence: 84, loyalty: 70, drama: 40, initiative: 78 },
    status: 'working',
    currentThought: 'Estratégias agressivas trazem grandes lucros.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
  {
    id: 'emp-init-4',
    name: 'Camila Fernandes',
    avatarSeed: 495,
    role: 'auxiliar',
    department: 'Producao',
    salary: 1900.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 88,
    energy: 92,
    productivity: 78,
    skills: { competence: 70, loyalty: 90, drama: 15, initiative: 35 },
    status: 'working',
    currentThought: 'Controle de qualidade é o segredo do sucesso.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
];

export const useNewGameWizard = () => {
  const dispatch = useAppDispatch();

  // Wizard Step (1 to 6)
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

  // Step 2: Company Name & Office
  const [companyName, setCompanyName] = useState<string>('Minha Empresa S/A');
  const [selectedOffice, setSelectedOffice] = useState<OfficeBuildingOption>(OFFICE_OPTIONS[1]);

  // Step 3: Products & Sales Channel
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(['prod-1', 'prod-2']);
  const [salesChannel, setSalesChannel] = useState<SalesChannel>('online');

  // Step 4: Desks & Workstations
  const [desksToBuy, setDesksToBuy] = useState<number>(2);

  // Step 5: Employees
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>(['emp-init-1', 'emp-init-2']);

  // Modal de Capacidade de Mesas Insuficiente
  const [isInsufficientDesksModalOpen, setIsInsufficientDesksModalOpen] = useState<boolean>(false);

  // Costs calculation
  const STARTING_LOAN = 50000;
  const DESK_UNIT_COST = 800;
  const desksCost = desksToBuy * DESK_UNIT_COST;
  const depositCost = selectedOffice.initialDeposit;
  const totalUpfrontCost = depositCost + desksCost;
  const remainingCash = STARTING_LOAN - totalUpfrontCost;

  // Reatividade de Expressão do Avatar do Presidente
  const currentPresidentMood = useMemo<NonNullable<PresidentCustomization['mood']>>(() => {
    if (isInsufficientDesksModalOpen) return 'stressed';
    if (currentStep === 1) return president.mood || 'normal';
    if (currentStep === 2) {
      if (selectedOffice.id === 'office-paulista') return 'happy';
      if (selectedOffice.id === 'office-garagem') return 'stressed';
      return 'normal';
    }
    if (currentStep === 3) {
      return selectedProductIds.length >= 2 ? 'happy' : 'normal';
    }
    if (currentStep === 4) {
      return remainingCash < 41000 ? 'stressed' : 'normal';
    }
    if (currentStep === 5) {
      return selectedCandidateIds.length === desksToBuy ? 'happy' : 'normal';
    }
    if (currentStep === 6) {
      return 'happy';
    }
    return 'normal';
  }, [
    currentStep,
    isInsufficientDesksModalOpen,
    president.mood,
    selectedOffice.id,
    selectedProductIds.length,
    remainingCash,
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
    if (currentStep === 2) {
      if (!companyName.trim()) {
        alert('Por favor, informe a Razão Social da empresa.');
        return;
      }
      if (desksToBuy > selectedOffice.maxDesks) {
        setDesksToBuy(selectedOffice.maxDesks);
      }
    }
    if (currentStep === 4) {
      if (selectedCandidateIds.length > desksToBuy) {
        setSelectedCandidateIds(selectedCandidateIds.slice(0, desksToBuy));
      }
    }
    setCurrentStep((prev) => Math.min(6, prev + 1));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleCancel = () => {
    dispatch(setScreenMode('main_menu'));
  };

  const handleGrandOpening = () => {
    // 1. Build Workstations
    const workstations: Workstation[] = [];
    for (let i = 1; i <= desksToBuy; i++) {
      workstations.push({
        id: `desk-${i}`,
        roomName: 'Operações',
        name: `Estação Operacional ${i.toString().padStart(2, '0')}`,
        assignedEmployeeId: null,
        isBroken: false,
        qualityLevel: 1,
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
        workstationId: assignedDesk ? assignedDesk.id : null,
        hiredAtDay: 1,
      };
    });

    // 3. Products
    const chosenProducts = AVAILABLE_PRODUCTS.filter((p) =>
      selectedProductIds.includes(p.id)
    );

    // 4. Setup Company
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

    // 5. Setup Finance
    dispatch(
      setInitialFinance({
        startingCash: STARTING_LOAN - desksCost,
        monthlyRent: selectedOffice.monthlyRent,
        initialDeposit: depositCost,
      })
    );

    // 6. Setup Employees
    dispatch(setInitialEmployees(hiredEmployees));

    // 7. Advance time & switch to dashboard
    dispatch(advanceToNextDay());
    dispatch(setScreenMode('game_dashboard'));
  };

  return {
    currentStep,
    president,
    updatePresidentField,
    currentPresidentMood,
    companyName,
    setCompanyName,
    selectedOffice,
    setSelectedOffice,
    selectedProductIds,
    handleToggleProduct,
    salesChannel,
    setSalesChannel,
    desksToBuy,
    setDesksToBuy,
    selectedCandidateIds,
    handleToggleCandidate,
    isInsufficientDesksModalOpen,
    handleCloseInsufficientModal,
    depositCost,
    desksCost,
    remainingCash,
    handleNextStep,
    handlePrevStep,
    handleCancel,
    handleGrandOpening,
  };
};
