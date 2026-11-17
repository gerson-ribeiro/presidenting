import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TopNavigation } from '@/UI/Components/organisms/TopNavigation';
import { OfficeUnitSwitcher } from '@/UI/Components/molecules/OfficeUnitSwitcher';
import { BranchManagementHub } from '@/UI/Components/organisms/BranchManagementHub';
import { DayRecapModal } from '@/UI/Components/organisms/DayRecapModal';
import { EmployeeCard } from '@/UI/Components/molecules/EmployeeCard';
import type { BranchOffice, DayRecapData, Employee } from '@/Shared/Types';

const createBranch = (overrides: Partial<BranchOffice> = {}): BranchOffice => ({
  id: 'branch-campinas_sp',
  regionId: 'campinas_sp',
  name: 'Filial Campinas',
  city: 'Campinas',
  state: 'SP',
  focus: 'vendas',
  managerEmployeeId: null,
  health: 100,
  morale: 80,
  chaosLevel: 10,
  dailyFixedCost: 420,
  lastDayRevenue: 1500,
  lastDayExpense: 420,
  lastDayProfit: 1080,
  lastDayEfficiency: 110,
  daysOpen: 1,
  openedAtDay: 1,
  lastSettledDay: 1,
  status: 'active',
  ...overrides,
});

const createEmployee = (overrides: Partial<Employee> = {}): Employee => ({
  id: 'emp-1',
  name: 'Roberto Gerente',
  avatarSeed: 1,
  role: 'gerente',
  department: 'Vendas',
  salary: 6500,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: null,
  morale: 85,
  energy: 85,
  productivity: 80,
  skills: { competence: 85, loyalty: 80, drama: 10, initiative: 75 },
  status: 'working',
  currentThought: 'Liderando!',
  hiredAtDay: 1,
  relationshipIds: {},
  ...overrides,
});

describe('Feature 003: UI Pixel Art de Filiais & Integração de Modais', () => {
  it('mantém TopNavigation sem novas abas e alterna entre Sede e Filiais via OfficeUnitSwitcher', () => {
    const onSelectTab = vi.fn();
    render(
      <TopNavigation
        companyName="Presidenting Corp"
        companyLevel={2}
        cash={20000}
        totalDebt={0}
        time={{ hour: 9, day: 1, month: 1, year: 1, totalDays: 1 }}
        speed={0}
        activeTab="office"
        onSetSpeed={vi.fn()}
        onSelectTab={onSelectTab}
      />
    );
    expect(screen.queryByText(/Filiais/i)).not.toBeInTheDocument();

    const onChangeView = vi.fn();
    render(
      <OfficeUnitSwitcher
        activeView="hq"
        onChangeView={onChangeView}
        branchesCount={1}
        maxBranchesAllowed={2}
        companyLevel={3}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Filiais & Expansão/i }));
    expect(onChangeView).toHaveBeenCalledWith('branches');
  });

  it('bloqueia abertura no Nível 1 e permite abrir, trocar foco, alocar gerente e encerrar no Nível 2+', () => {
    const onOpenBranch = vi.fn();
    const { rerender } = render(
      <BranchManagementHub
        branches={[]}
        companyLevel={1}
        cash={50000}
        maxBranchesAllowed={0}
        salesDemandBonusPct={0}
        eligibleManagers={[]}
        allEmployees={[]}
        onOpenBranch={onOpenBranch}
        onChangeFocus={vi.fn()}
        onAssignManager={vi.fn()}
        onCloseBranch={vi.fn()}
      />
    );
    expect(screen.getAllByText(/desbloqueia a partir do Nível 2/i)[0]).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Abrir Filial/i })[0]).toBeDisabled();

    const onChangeFocus = vi.fn();
    const onAssignManager = vi.fn();
    const onCloseBranch = vi.fn();
    const mgr = createEmployee();

    rerender(
      <BranchManagementHub
        branches={[createBranch()]}
        companyLevel={3}
        cash={20000}
        maxBranchesAllowed={2}
        salesDemandBonusPct={8}
        eligibleManagers={[mgr]}
        allEmployees={[mgr]}
        onOpenBranch={onOpenBranch}
        onChangeFocus={onChangeFocus}
        onAssignManager={onAssignManager}
        onCloseBranch={onCloseBranch}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Abrir Filial/i })[0]);
    expect(onOpenBranch).toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Foco operacional de Filial Campinas/i), {
      target: { value: 'producao' },
    });
    expect(onChangeFocus).toHaveBeenCalledWith('branch-campinas_sp', 'producao');

    fireEvent.change(screen.getByLabelText(/Gerente responsável por Filial Campinas/i), {
      target: { value: 'emp-1' },
    });
    expect(onAssignManager).toHaveBeenCalledWith('branch-campinas_sp', 'emp-1');

    fireEvent.click(screen.getByRole('button', { name: /Encerrar/i }));
    expect(onCloseBranch).toHaveBeenCalledWith('branch-campinas_sp');
  });

  it('exibe aba Filiais no DayRecapModal e funciona normalmente sem branchRecords', () => {
    const baseRecap: DayRecapData = {
      day: 3,
      month: 1,
      grossRevenue: 5000,
      operatingExpenses: 2000,
      netProfit: 3000,
      unitsSold: 20,
      incidentsCount: 0,
      moraleAverage: 85,
    };

    const { rerender } = render(
      <DayRecapModal isOpen={true} recapData={baseRecap} onAdvanceDay={vi.fn()} />
    );
    expect(screen.queryByRole('button', { name: /Filiais/i })).not.toBeInTheDocument();

    rerender(
      <DayRecapModal
        isOpen={true}
        recapData={{
          ...baseRecap,
          branchRecords: [
            {
              branchId: 'branch-campinas_sp',
              branchName: 'Filial Campinas',
              city: 'Campinas',
              state: 'SP',
              focus: 'vendas',
              managerName: 'Roberto Gerente',
              revenue: 1500,
              fixedCost: 420,
              incidentCost: 0,
              netProfit: 1080,
              efficiencyPct: 110,
              chaosLevel: 5,
              status: 'active',
            },
          ],
        }}
        onAdvanceDay={vi.fn()}
      />
    );

    expect(screen.getByText(/Resultado das Filiais/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Filiais \(1\)/i }));
    expect(screen.getByText(/Filial Campinas/i)).toBeInTheDocument();
    expect(screen.getByText(/Gerente: Roberto Gerente/i)).toBeInTheDocument();
  });

  it('exibe badge de lotação regional no EmployeeCard quando gerencia filial', () => {
    render(
      <EmployeeCard
        employee={createEmployee()}
        branchLabel="📍 Filial Campinas (Campinas)"
      />
    );
    expect(screen.getByText('📍 Filial Campinas (Campinas)')).toBeInTheDocument();
  });
});
