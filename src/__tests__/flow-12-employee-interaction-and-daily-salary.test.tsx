import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import employeeReducer, {
  setEmployeeDailyTask,
  transferEmployeeDepartment,
  giveEmployeeFeedback,
  type EmployeeState,
} from '@/Core/Redux/slices/employeeSlice';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { EmployeeInteractionModal } from '@/UI/Components/organisms/EmployeeInteractionModal';
import type { Employee } from '@/Shared/Types';
import type { RootState } from '@/Core/Redux/store';

const mockEmployee: Employee = {
  id: 'emp-10',
  name: 'Luciana Rocha',
  avatarSeed: 12,
  role: 'analista',
  department: 'Producao',
  salary: 2200,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: 'desk-1',
  morale: 60,
  energy: 70,
  productivity: 80,
  skills: {
    competence: 70,
    loyalty: 75,
    drama: 40,
    initiative: 65,
  },
  status: 'working',
  currentThought: 'Desenvolvendo melhorias no processo produtivo.',
  hiredAtDay: 1,
  relationshipIds: {},
};

describe('Fluxo 12: Gestão, Interação com Funcionários e Pagamento Diário de Salários CLT', () => {
  describe('Economia & Pagamento Diário de Salários CLT (financialEngine)', () => {
    it('deve debitar a diária CLT (salary / 22) de todos os colaboradores no encerramento do expediente', () => {
      const dispatch = vi.fn();

      const fakeState = {
        game: {
          time: { hour: 18, day: 5, month: 1 },
          workshift: { startHour: 8, endHour: 18 },
        },
        company: {
          products: [],
          condoFee: 0,
          cleaningServiceType: 'none',
        },
        finance: {
          cash: 50000,
          monthlyRent: 2000,
          bankLoan: { monthlyInstallment: 1000 },
        },
        employee: {
          employees: [
            { ...mockEmployee, salary: 2200 }, // diária: 100
            { ...mockEmployee, id: 'emp-11', salary: 1100 }, // diária: 50
          ],
        },
      } as unknown as RootState;

      processHourlyEconomy(dispatch, fakeState);

      // Total esperado: 100 + 50 = 150
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'finance/addExpense',
          payload: expect.objectContaining({
            amount: 150,
            category: 'salarios',
            description: expect.stringContaining('Diária Salarial CLT'),
          }),
        })
      );

      // Notificação de confirmação emitida
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'game/addNotification',
          payload: expect.objectContaining({
            title: 'Diária Salarial Paga',
          }),
        })
      );
    });
  });

  describe('Reducers do employeeSlice para Diretrizes e Feedbacks', () => {
    const baseState: EmployeeState = {
      employees: [mockEmployee],
      candidates: [],
      lawsuits: [],
    };

    it('setEmployeeDailyTask deve atribuir tarefa e aplicar efeitos imediatos', () => {
      // 1. focus_productivity: +15 produtividade
      let state = employeeReducer(
        baseState,
        setEmployeeDailyTask({ employeeId: 'emp-10', task: 'focus_productivity' })
      );
      expect(state.employees[0].dailyTask).toBe('focus_productivity');
      expect(state.employees[0].productivity).toBe(95);

      // 2. wellness_rest: +15 moral, +20 energia, status coffee
      state = employeeReducer(
        baseState,
        setEmployeeDailyTask({ employeeId: 'emp-10', task: 'wellness_rest' })
      );
      expect(state.employees[0].dailyTask).toBe('wellness_rest');
      expect(state.employees[0].morale).toBe(75);
      expect(state.employees[0].energy).toBe(90);
      expect(state.employees[0].status).toBe('coffee');

      // 3. training: +5 competência
      state = employeeReducer(
        baseState,
        setEmployeeDailyTask({ employeeId: 'emp-10', task: 'training' })
      );
      expect(state.employees[0].skills.competence).toBe(75);
    });

    it('transferEmployeeDepartment deve atualizar departamento e pensamento', () => {
      const state = employeeReducer(
        baseState,
        transferEmployeeDepartment({ employeeId: 'emp-10', department: 'Vendas' })
      );
      expect(state.employees[0].department).toBe('Vendas');
      expect(state.employees[0].currentThought).toContain('Vendas');
    });

    it('giveEmployeeFeedback praise deve conceder +15 Moral e +5 Lealdade', () => {
      const state = employeeReducer(
        baseState,
        giveEmployeeFeedback({ employeeId: 'emp-10', type: 'praise' })
      );
      expect(state.employees[0].morale).toBe(75);
      expect(state.employees[0].skills.loyalty).toBe(80);
    });

    it('giveEmployeeFeedback reprimand deve reduzir drama, moral e reorientar para working se ocioso', () => {
      const slackingEmployeeState: EmployeeState = {
        ...baseState,
        employees: [{ ...mockEmployee, status: 'slacking' }],
      };
      const state = employeeReducer(
        slackingEmployeeState,
        giveEmployeeFeedback({ employeeId: 'emp-10', type: 'reprimand' })
      );
      expect(state.employees[0].morale).toBe(50);
      expect(state.employees[0].skills.drama).toBe(25);
      expect(state.employees[0].status).toBe('working');
    });

    it('giveEmployeeFeedback coffee deve conceder energia e moral', () => {
      const state = employeeReducer(
        baseState,
        giveEmployeeFeedback({ employeeId: 'emp-10', type: 'coffee' })
      );
      expect(state.employees[0].morale).toBe(70);
      expect(state.employees[0].energy).toBe(85);
      expect(state.employees[0].status).toBe('coffee');
    });
  });

  describe('Componente EmployeeInteractionModal', () => {
    it('deve renderizar detalhes cadastrais, pensamentos e métricas na Visão Geral', () => {
      render(
        <EmployeeInteractionModal
          isOpen={true}
          onClose={() => {}}
          employee={mockEmployee}
          onSetDailyTask={() => {}}
          onTransferDepartment={() => {}}
          onGiveFeedback={() => {}}
          onPromote={() => {}}
          onFire={() => {}}
        />
      );

      expect(screen.getByText('Luciana Rocha')).toBeInTheDocument();
      expect(screen.getByText(/Desenvolvendo melhorias no processo produtivo/i)).toBeInTheDocument();
      expect(screen.getByText(/100,00\/dia/)).toBeInTheDocument();
      expect(screen.getByText(/2\.200,00\/mês/)).toBeInTheDocument();
      expect(screen.getByText('60/100')).toBeInTheDocument(); // Moral
      expect(screen.getAllByText('70/100')).toHaveLength(2); // Energia e Competência
    });

    it('deve alternar para a aba de tarefas e permitir acionar nova diretriz', () => {
      const handleSetTask = vi.fn();
      render(
        <EmployeeInteractionModal
          isOpen={true}
          onClose={() => {}}
          employee={mockEmployee}
          onSetDailyTask={handleSetTask}
          onTransferDepartment={() => {}}
          onGiveFeedback={() => {}}
          onPromote={() => {}}
          onFire={() => {}}
        />
      );

      fireEvent.click(screen.getByText('🎯 Diretrizes Diárias'));
      expect(screen.getByText('Foco em Produção')).toBeInTheDocument();
      expect(screen.getByText('Foco em Vendas')).toBeInTheDocument();

      const activateBtn = screen.getAllByText('Ativar Diretriz')[0];
      fireEvent.click(activateBtn);
      expect(handleSetTask).toHaveBeenCalledWith('emp-10', 'focus_productivity');
    });

    it('deve permitir enviar elogio, puxão de orelha e café na aba de feedbacks', () => {
      const handleFeedback = vi.fn();
      render(
        <EmployeeInteractionModal
          isOpen={true}
          onClose={() => {}}
          employee={mockEmployee}
          onSetDailyTask={() => {}}
          onTransferDepartment={() => {}}
          onGiveFeedback={handleFeedback}
          onPromote={() => {}}
          onFire={() => {}}
        />
      );

      fireEvent.click(screen.getByText('💬 Feedbacks'));
      fireEvent.click(screen.getByText('Elogiar'));
      expect(handleFeedback).toHaveBeenCalledWith('emp-10', 'praise');

      fireEvent.click(screen.getByText('Admoestar'));
      expect(handleFeedback).toHaveBeenCalledWith('emp-10', 'reprimand');

      fireEvent.click(screen.getByText('Pagar Café'));
      expect(handleFeedback).toHaveBeenCalledWith('emp-10', 'coffee');
    });

    it('deve permitir transferir departamento, promover e demitir na aba carreira', () => {
      const handleTransfer = vi.fn();
      const handlePromote = vi.fn();
      const handleFire = vi.fn();

      render(
        <EmployeeInteractionModal
          isOpen={true}
          onClose={() => {}}
          employee={mockEmployee}
          onSetDailyTask={() => {}}
          onTransferDepartment={handleTransfer}
          onGiveFeedback={() => {}}
          onPromote={handlePromote}
          onFire={handleFire}
        />
      );

      fireEvent.click(screen.getByText('💼 Carreira & Lotação'));
      fireEvent.click(screen.getByText('Vendas'));
      expect(handleTransfer).toHaveBeenCalledWith('emp-10', 'Vendas');

      fireEvent.click(screen.getByText(/Promover para/i));
      expect(handlePromote).toHaveBeenCalledWith('emp-10', expect.any(String), expect.any(Number));

      fireEvent.click(screen.getByText(/Demitir Sem Justa Causa/i));
      expect(handleFire).toHaveBeenCalledWith(
        'emp-10',
        'sem_justa_causa',
        expect.any(String)
      );
    });
  });
});
