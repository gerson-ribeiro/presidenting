import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import companyReducer, {
  expandOfficeCapacity,
  installComfortUpgrade,
  relocateOffice,
  type CompanyState,
} from '@/Core/Redux/slices/companySlice';
import financeReducer, {
  setMonthlyRent,
  type FinanceState,
} from '@/Core/Redux/slices/financeSlice';
import { OfficeRenovationModal } from '@/UI/Components/organisms/OfficeRenovationModal';
import { OFFICE_CATALOG } from '@/Shared/Constants/officeCatalog';

const mockBuilding = OFFICE_CATALOG[1]; // Casa Comercial Antiga (base 4, max 8)

const mockCompany: CompanyState = {
  name: 'MegaCorp S/A',
  level: 2,
  xp: 100,
  xpToNextLevel: 1000,
  reputation: 50,
  officeBuilding: mockBuilding,
  currentOfficeMaxDesks: 4,
  comfortUpgrades: [],
  salesChannel: 'online',
  workstations: [
    { id: 'desk-1', roomName: 'Operações', name: 'Mesa 1', assignedEmployeeId: null, isBroken: false, qualityLevel: 1 },
    { id: 'desk-2', roomName: 'Operações', name: 'Mesa 2', assignedEmployeeId: null, isBroken: false, qualityLevel: 1 },
  ],
  products: [],
  departments: { Geral: true, Producao: true, Vendas: true, RH: false, Financeiro: false, Juridico: false },
  delegations: {
    Geral: { department: 'Geral', assignedLeaderId: null, activeDirectives: [] },
    Producao: { department: 'Producao', assignedLeaderId: null, activeDirectives: [] },
    Vendas: { department: 'Vendas', assignedLeaderId: null, activeDirectives: [] },
    RH: { department: 'RH', assignedLeaderId: null, activeDirectives: [] },
    Financeiro: { department: 'Financeiro', assignedLeaderId: null, activeDirectives: [] },
    Juridico: { department: 'Juridico', assignedLeaderId: null, activeDirectives: [] },
  },
  president: {
    name: 'Presidente',
    skinToneIndex: 1,
    hairColorIndex: 0,
    hairStyle: 'executive',
    facialHair: 'none',
    suitColorIndex: 0,
    tieColorIndex: 0,
    glasses: 'none',
    mood: 'normal',
  },
};

const mockFinance: FinanceState = {
  cash: 25000,
  bankLoan: {
    principal: 50000,
    interestRateMonthly: 0.035,
    monthlyInstallment: 2450,
    remainingInstallments: 36,
    totalDebtRemaining: 88200,
  },
  monthlyRent: 1600,
  history: [],
  todayRevenue: 0,
  todayExpenses: 0,
  monthRevenue: 0,
  monthExpenses: 0,
};

describe('Fluxo 11: Sistema de Gestão Predial, Reformas e Mudança de Sede', () => {
  it('Reducer expandOfficeCapacity deve expandir capacidade física respeitando teto maxDesks', () => {
    let state = companyReducer(mockCompany, expandOfficeCapacity({ addedDesks: 2 }));
    expect(state.currentOfficeMaxDesks).toBe(6);

    state = companyReducer(state, expandOfficeCapacity({ addedDesks: 2 }));
    expect(state.currentOfficeMaxDesks).toBe(8); // Teto atingido

    // Tentativa de expandir além do teto máximo de 8
    state = companyReducer(state, expandOfficeCapacity({ addedDesks: 2 }));
    expect(state.currentOfficeMaxDesks).toBe(8);
  });

  it('Reducer installComfortUpgrade deve instalar upgrades e bonificar reputação em executive_decor', () => {
    let state = companyReducer(mockCompany, installComfortUpgrade('ac_central'));
    expect(state.comfortUpgrades).toContain('ac_central');
    expect(state.reputation).toBe(50);

    state = companyReducer(state, installComfortUpgrade('executive_decor'));
    expect(state.comfortUpgrades).toContain('executive_decor');
    expect(state.reputation).toBe(60); // +10 reputação

    // Não duplica se instalado novamente
    state = companyReducer(state, installComfortUpgrade('executive_decor'));
    expect(state.comfortUpgrades.filter((u) => u === 'executive_decor').length).toBe(1);
    expect(state.reputation).toBe(60);
  });

  it('Reducer relocateOffice deve redefinir o imóvel e capacidade física para baseDesks', () => {
    const paulista = OFFICE_CATALOG.find((o) => o.id === 'office-paulista')!;
    const state = companyReducer(mockCompany, relocateOffice(paulista));

    expect(state.officeBuilding?.id).toBe('office-paulista');
    expect(state.currentOfficeMaxDesks).toBe(12); // baseDesks da Paulista
  });

  it('Reducer setMonthlyRent deve atualizar aluguel no financeSlice', () => {
    const state = financeReducer(mockFinance, setMonthlyRent(6000));
    expect(state.monthlyRent).toBe(6000);
  });

  it('OfficeRenovationModal deve renderizar abas, barra de ocupação e disparar reforma', () => {
    const onRenovate = vi.fn();
    const onUpgrade = vi.fn();
    const onRelocate = vi.fn();

    render(
      <OfficeRenovationModal
        isOpen={true}
        onClose={() => {}}
        company={mockCompany}
        finance={mockFinance}
        onPerformRenovation={onRenovate}
        onBuyComfortUpgrade={onUpgrade}
        onRelocateOffice={onRelocate}
      />
    );

    expect(screen.getByText('🏗️ GESTÃO PREDIAL, REFORMAS & SEDE')).toBeInTheDocument();
    expect(screen.getByText('Casa Comercial Antiga')).toBeInTheDocument();
    expect(screen.getByText(/Derrubada de divisórias drywall/i)).toBeInTheDocument();

    const renovateBtn = screen.getByText(/Contratar Reforma/i);
    fireEvent.click(renovateBtn);
    expect(onRenovate).toHaveBeenCalled();

    // Troca para aba Conforto
    fireEvent.click(screen.getByText(/2. Conforto & Climatização/i));
    expect(screen.getByText('Ar Condicionado Central')).toBeInTheDocument();

    // Troca para aba Mudar de Sede
    fireEvent.click(screen.getByText(/3. Mudar de Sede/i));
    expect(screen.getByText('Andar Corporativo na Av. Paulista')).toBeInTheDocument();
  });
});
