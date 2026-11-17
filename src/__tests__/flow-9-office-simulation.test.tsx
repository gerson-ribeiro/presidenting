import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { OfficeSimulationView } from '@/UI/Components/organisms/OfficeSimulationView';
import type { CompanyState } from '@/Core/Redux/slices/companySlice';
import type { Employee } from '@/Shared/Types';

const mockCompany: CompanyState = {
  name: 'Empresa Teste S/A',
  level: 3,
  xp: 150,
  xpToNextLevel: 1000,
  reputation: 75,
  officeBuilding: {
    id: 'office-centro',
    name: 'Sala Comercial no Centro',
    description: 'Sede central',
    monthlyRent: 2500,
    condoFee: 650,
    baseDesks: 6,
    maxDesks: 6,
    isExpandable: true,
    initialDeposit: 2500,
    prestigeLevel: 2,
    perks: [],
  },
  currentOfficeMaxDesks: 6,
  comfortUpgrades: [],
  salesChannel: 'online',
  workstations: [
    {
      id: 'desk-1',
      roomName: 'Operações',
      name: 'Mesa 01',
      assignedEmployeeId: 'emp-1',
      isBroken: false,
      qualityLevel: 1,
    },
    {
      id: 'desk-2',
      roomName: 'Operações',
      name: 'Mesa 02',
      assignedEmployeeId: null,
      isBroken: true,
      qualityLevel: 1,
    },
  ],
  products: [],
  departments: { Geral: true, Producao: true, Vendas: true, RH: false, Financeiro: false, Juridico: false, TI: false },
  branches: [],
  delegations: {
    Geral: { department: 'Geral', assignedLeaderId: null, activeDirectives: [] },
    Producao: { department: 'Producao', assignedLeaderId: null, activeDirectives: [] },
    Vendas: { department: 'Vendas', assignedLeaderId: null, activeDirectives: [] },
    RH: { department: 'RH', assignedLeaderId: null, activeDirectives: [] },
    Financeiro: { department: 'Financeiro', assignedLeaderId: null, activeDirectives: [] },
    Juridico: { department: 'Juridico', assignedLeaderId: null, activeDirectives: [] },
    TI: { department: 'TI', assignedLeaderId: null, activeDirectives: [] },
  },
  condoFee: 650,
  cleanlinessLevel: 100,
  cleaningServiceType: 'none',
  condoViolationsCount: 0,
  rawMaterials: 60,
  selectedSupplierId: 'supplier-distribuidora',
  itSupportService: 'none',
  itSupportOptionId: 'it-bytefix',
  presidentSkillPoints: 1,
  unlockedPresidentSkills: [],
  quests: [],
  lastDailyQuestRealDate: '2026-09-20',
  activeMarketingCampaign: null,
  marketingDelegatedLeaderId: null,
  patents: [],
  activeResearchId: null,
  totalRoyaltiesEarned: 0,
  lastSatisfactionSurvey: null,
  physicalUnits: [
    {
      id: 'unit-1',
      name: 'Conjunto 01',
      roomName: 'Operações',
      desksCapacity: 6,
      monthlyRent: 2500,
      condoFee: 650,
      initialDeposit: 2500,
      isMainUnit: true,
    },
  ],
  president: {
    name: 'Dr. Roberto Teste',
    skinToneIndex: 1,
    hairColorIndex: 0,
    hairStyle: 'executive',
    facialHair: 'none',
    suitColorIndex: 0,
    tieColorIndex: 1,
    glasses: 'none',
    mood: 'happy',
  },
};

const mockEmployees: Employee[] = [
  {
    id: 'emp-1',
    name: 'Roberto Silva',
    avatarSeed: 101,
    role: 'auxiliar',
    department: 'Producao',
    salary: 1850,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: 'desk-1',
    morale: 85,
    energy: 90,
    productivity: 80,
    skills: { competence: 70, loyalty: 80, drama: 10, initiative: 50 },
    status: 'working',
    currentThought: 'Focando na produção.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
  {
    id: 'emp-coffee',
    name: 'Juliana Costa',
    avatarSeed: 202,
    role: 'assistente',
    department: 'Vendas',
    salary: 2200,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 90,
    energy: 80,
    productivity: 75,
    skills: { competence: 75, loyalty: 85, drama: 20, initiative: 60 },
    status: 'coffee',
    currentThought: 'Café da manhã reforçado.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
];

describe('Fluxo 9: Escritório Vivo & Avatares (OfficeSimulationView)', () => {
  it('deve renderizar a Sala da Diretoria com o avatar e nome do Presidente', () => {
    render(
      <OfficeSimulationView
        company={mockCompany}
        employees={mockEmployees}
        onSelectEmployee={() => {}}
      />
    );

    expect(screen.getByText('DIRETORIA EXECUTIVA')).toBeInTheDocument();
    expect(screen.getByText('Dr. Roberto Teste')).toBeInTheDocument();
    expect(screen.getByText(/Nível 3/i)).toBeInTheDocument();
  });

  it('deve renderizar colaborador na estação de trabalho com emote correspondente', () => {
    render(
      <OfficeSimulationView
        company={mockCompany}
        employees={mockEmployees}
        onSelectEmployee={() => {}}
      />
    );

    expect(screen.getByText('Roberto Silva')).toBeInTheDocument();
    expect(screen.getByText('Mesa 01')).toBeInTheDocument();
    expect(screen.getByTitle('Status: working')).toHaveTextContent('💡');
    expect(screen.getByText(/Focando na produção/i)).toBeInTheDocument();
  });

  it('deve exibir estação danificada e disparar onRepairWorkstation ao clicar', () => {
    const handleRepair = vi.fn();

    render(
      <OfficeSimulationView
        company={mockCompany}
        employees={mockEmployees}
        onSelectEmployee={() => {}}
        onRepairWorkstation={handleRepair}
      />
    );

    expect(screen.getByText('DANIFICADO')).toBeInTheDocument();
    expect(screen.getByText('COMPUTADOR QUEBRADO')).toBeInTheDocument();

    const repairCard = screen.getByText('COMPUTADOR QUEBRADO').closest('div');
    fireEvent.click(repairCard!);

    expect(handleRepair).toHaveBeenCalledWith('desk-2');
  });

  it('deve renderizar áreas de descompressão com colaboradores na Copa', () => {
    const handleSelect = vi.fn();

    render(
      <OfficeSimulationView
        company={mockCompany}
        employees={mockEmployees}
        onSelectEmployee={handleSelect}
      />
    );

    expect(screen.getByText('COPA & DESCOMPRESSÃO')).toBeInTheDocument();
    expect(screen.getByText('Juliana')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Juliana'));
    expect(handleSelect).toHaveBeenCalledWith(mockEmployees[1]);
  });
});
