import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer, {
  fireEmployee,
  triggerIndirectTerminationLawsuit,
  assignLawyerToLawsuit,
  settleLawsuit,
  reinstateEmployee,
} from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { LegalDepartment } from '@/UI/Components/organisms/LegalDepartment';
import { CourtHearingModal } from '@/UI/Components/organisms/CourtHearingModal';
import type { Employee, Lawsuit, CourtHearingState } from '@/Shared/Types';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
      market: marketReducer,
    },
  });

const mockEmployee: Employee = {
  id: 'emp-reclamante-1',
  name: 'Osvaldo Alcantara',
  avatarSeed: 42,
  role: 'analista',
  department: 'Producao',
  experienceLevel: 'pleno',
  salary: 3200,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: 'desk-1',
  morale: 20,
  energy: 50,
  productivity: 60,
  skills: {
    competence: 70,
    loyalty: 30,
    drama: 75,
    initiative: 40,
  },
  status: 'working',
  currentThought: 'Trabalhando sob estresse severo.',
  hiredAtDay: 1,
  relationshipIds: {},
};

describe('Fluxo 21: Processos Trabalhistas CLT, Juiz IA & Audiência Interativa no TRT', () => {
  describe('1. Mecânica de Reclamatórias & Categorias de Causa', () => {
    it('deve gerar processo de reversão de justa causa com snapshot do colaborador ao demitir com justa causa', () => {
      const store = createTestStore();
      store.dispatch({
        type: 'employee/setInitialEmployees',
        payload: [mockEmployee],
      });

      store.dispatch(
        fireEmployee({
          employeeId: mockEmployee.id,
          dismissalType: 'justa_causa',
          reason: 'Alegada insubordinação por recusar hora extra não remunerada',
          forceLawsuit: true,
          day: 3,
        })
      );

      const state = store.getState().employee;
      expect(state.employees.length).toBe(0);
      expect(state.lawsuits.length).toBe(1);

      const lawsuit = state.lawsuits[0];
      expect(lawsuit.employeeName).toBe('Osvaldo Alcantara');
      expect(lawsuit.claimCategory).toBe('reversao_justa_causa');
      expect(lawsuit.dismissalType).toBe('justa_causa');
      expect(lawsuit.filedAtDay).toBe(3);
      expect(lawsuit.status).toBe('pending');
      expect(lawsuit.claimedAmount).toBe(mockEmployee.salary * 8);
      expect(lawsuit.exEmployeeSnapshot).toBeDefined();
      expect(lawsuit.exEmployeeSnapshot?.name).toBe('Osvaldo Alcantara');
    });

    it('deve gerar processo por rescisão indireta (Art. 483 CLT) quando colaborador pede demissão por estresse/ambiente tóxico', () => {
      const store = createTestStore();
      store.dispatch({
        type: 'employee/setInitialEmployees',
        payload: [mockEmployee],
      });

      store.dispatch(
        triggerIndirectTerminationLawsuit({
          employeeId: mockEmployee.id,
          reason: 'Rescisão Indireta por Assédio Moral e Burnout',
          day: 5,
        })
      );

      const state = store.getState().employee;
      expect(state.employees.length).toBe(0);
      expect(state.lawsuits.length).toBe(1);

      const lawsuit = state.lawsuits[0];
      expect(lawsuit.dismissalType).toBe('pedido_demissao');
      expect(lawsuit.claimCategory).toBe('rescisao_indireta');
      expect(lawsuit.claimedAmount).toBe(mockEmployee.salary * 8);
      expect(lawsuit.status).toBe('pending');
    });
  });

  describe('2. Designação de Defesa & Conciliação Homologada', () => {
    it('deve designar advogado externo ou interno alterando status para hearing', () => {
      const store = createTestStore();
      const mockLawsuit: Lawsuit = {
        id: 'lawsuit-test-1',
        employeeId: 'emp-1',
        employeeName: 'Osvaldo Alcantara',
        dismissalType: 'justa_causa',
        claimCategory: 'reversao_justa_causa',
        reason: 'Demissão arbitrária',
        claimedAmount: 25600,
        status: 'pending',
      };

      store.dispatch({
        type: 'employee/loadEmployeeState',
        payload: {
          employees: [],
          candidates: [],
          lawsuits: [mockLawsuit],
        },
      });

      store.dispatch(
        assignLawyerToLawsuit({
          lawsuitId: mockLawsuit.id,
          lawyerId: 'external',
          lawyerType: 'external',
          lawyerCost: 1200,
        })
      );

      const updatedLawsuit = store.getState().employee.lawsuits[0];
      expect(updatedLawsuit.status).toBe('hearing');
      expect(updatedLawsuit.lawyerType).toBe('external');
      expect(updatedLawsuit.lawyerCost).toBe(1200);
    });

    it('deve homologar acordo amigável extinguindo a ação e registrando quitação sem reintegração', () => {
      const store = createTestStore();
      const mockLawsuit: Lawsuit = {
        id: 'lawsuit-test-2',
        employeeId: 'emp-1',
        employeeName: 'Osvaldo Alcantara',
        dismissalType: 'justa_causa',
        claimCategory: 'reversao_justa_causa',
        reason: 'Demissão arbitrária',
        claimedAmount: 20000,
        status: 'hearing',
      };

      store.dispatch({
        type: 'employee/loadEmployeeState',
        payload: {
          employees: [],
          candidates: [],
          lawsuits: [mockLawsuit],
        },
      });

      store.dispatch(
        settleLawsuit({
          lawsuitId: mockLawsuit.id,
          agreedAmount: 11000,
          notes: 'Acordo firmado em audiência preliminar.',
        })
      );

      const settled = store.getState().employee.lawsuits[0];
      expect(settled.status).toBe('settled');
      expect(settled.verdict?.indemnificationPaid).toBe(11000);
      expect(settled.verdict?.reinstated).toBe(false);
      expect(settled.verdict?.verdictType).toBe('procedente_parcial');
    });
  });

  describe('3. Reintegração Efetiva no Quadro Funcional', () => {
    it('deve restaurar o colaborador aos quadros da empresa quando houver ordem judicial de reintegração', () => {
      const store = createTestStore();
      const mockLawsuit: Lawsuit = {
        id: 'lawsuit-reint-1',
        employeeId: 'emp-reclamante-1',
        employeeName: 'Osvaldo Alcantara',
        dismissalType: 'justa_causa',
        claimCategory: 'reversao_justa_causa',
        reason: 'Justa causa forjada',
        claimedAmount: 25000,
        status: 'verdict_given',
        exEmployeeSnapshot: {
          id: 'emp-reclamante-1',
          name: 'Osvaldo Alcantara',
          avatarSeed: 42,
          salary: 3200,
          role: 'analista',
          department: 'Producao',
          skills: { competence: 70, loyalty: 30, drama: 75, initiative: 40 },
        },
        verdict: {
          indemnificationPaid: 15000,
          reinstated: true,
          judgeNotes: 'DETERMINO A IMEDIATA REINTEGRAÇÃO.',
          verdictType: 'procedente_total',
        },
      };

      store.dispatch({
        type: 'employee/loadEmployeeState',
        payload: {
          employees: [],
          candidates: [],
          lawsuits: [mockLawsuit],
        },
      });

      expect(store.getState().employee.employees.length).toBe(0);

      store.dispatch(reinstateEmployee({ lawsuitId: 'lawsuit-reint-1' }));

      const employees = store.getState().employee.employees;
      expect(employees.length).toBe(1);
      const reinstated = employees[0];
      expect(reinstated.name).toBe('Osvaldo Alcantara');
      expect(reinstated.workstationId).toBeNull(); // Retorna demandando mesa!
      expect(reinstated.currentThought).toContain('Justiça do Trabalho');
      expect(reinstated.morale).toBe(45);
    });
  });

  describe('4. Componente LegalDepartment & Métricas', () => {
    it('deve renderizar o painel de contencioso com processos em andamento, passivo e botão de audiência', () => {
      const mockLawsuits: Lawsuit[] = [
        {
          id: 'lawsuit-1',
          employeeId: 'emp-1',
          employeeName: 'Juliana Costa',
          dismissalType: 'justa_causa',
          claimCategory: 'reversao_justa_causa',
          reason: 'Fui demitida sem motivo plausível.',
          claimedAmount: 22000,
          status: 'hearing',
          assignedLawyerId: 'external',
          lawyerType: 'external',
        },
      ];

      const onOpenCourtHearing = vi.fn();
      const onAssignLawyer = vi.fn();
      const onSimulateHearing = vi.fn();

      render(
        <LegalDepartment
          lawsuits={mockLawsuits}
          employees={[]}
          cash={50000}
          onAssignLawyer={onAssignLawyer}
          onSimulateHearing={onSimulateHearing}
          onOpenCourtHearing={onOpenCourtHearing}
        />
      );

      expect(screen.getByText(/Contencioso Trabalhista/i)).toBeInTheDocument();
      expect(screen.getByText(/Processo TRT: Juliana Costa/i)).toBeInTheDocument();
      expect(screen.getByText(/Ação Anulatória com Reversão de Justa Causa/i)).toBeInTheDocument();
      expect(screen.getByText(/Abrir Audiência TRT/i)).toBeInTheDocument();

      const btnHearing = screen.getByText(/Abrir Audiência TRT/i);
      fireEvent.click(btnHearing);
      expect(onOpenCourtHearing).toHaveBeenCalledWith('lawsuit-1');
    });
  });

  describe('5. Modal Interativo da Audiência no TRT (CourtHearingModal)', () => {
    const mockHearing: CourtHearingState = {
      lawsuitId: 'lawsuit-1',
      phase: 'conciliation',
      settlementOffer: 12000,
      judgeDialog: 'Declaro aberta a presente audiência. A reclamada possui proposta de acordo?',
      claimantDialog: 'Exijo indenização cabal pelos meus direitos sonegados!',
      companyDialog: 'A empresa contesta o pleito inicial.',
    };

    const mockLawsuit: Lawsuit = {
      id: 'lawsuit-1',
      employeeId: 'emp-1',
      employeeName: 'Juliana Costa',
      dismissalType: 'justa_causa',
      claimCategory: 'reversao_justa_causa',
      reason: 'Fui demitida injustamente',
      claimedAmount: 24000,
      status: 'hearing',
      lawyerType: 'external',
    };

    it('deve renderizar a fase de conciliação com oferta de acordo e botões de ação', () => {
      const onProposeSettlement = vi.fn();
      const onRejectSettlement = vi.fn();

      render(
        <CourtHearingModal
          isOpen={true}
          onClose={vi.fn()}
          hearing={mockHearing}
          lawsuit={mockLawsuit}
          cash={30000}
          onProposeSettlement={onProposeSettlement}
          onRejectSettlementAndGoToDefense={onRejectSettlement}
          onSelectDefenseArgument={vi.fn()}
          onExecuteVerdict={vi.fn()}
        />
      );

      expect(screen.getByText(/AUDIÊNCIA TRT - JULIANA COSTA/i)).toBeInTheDocument();
      expect(screen.getByText(/Juiz do Trabalho IA/i)).toBeInTheDocument();
      expect(screen.getByText(/Declaro aberta a presente audiência/i)).toBeInTheDocument();
      expect(screen.getByText(/Tentativa de Conciliação Previa/i)).toBeInTheDocument();

      const btnPropose = screen.getByText(/Oferecer Acordo/i);
      fireEvent.click(btnPropose);
      expect(onProposeSettlement).toHaveBeenCalledWith('lawsuit-1', expect.any(Number));

      const btnReject = screen.getByText(/Recusar Acordo & Ir a Julgamento/i);
      fireEvent.click(btnReject);
      expect(onRejectSettlement).toHaveBeenCalledWith('lawsuit-1');
    });

    it('deve renderizar as teses de defesa na fase de instrução e permitir sustentação oral', () => {
      const onSelectDefense = vi.fn();
      const defenseHearing: CourtHearingState = {
        ...mockHearing,
        phase: 'defense',
        judgeDialog: 'Passemos à instrução e apresentação das teses.',
      };

      render(
        <CourtHearingModal
          isOpen={true}
          onClose={vi.fn()}
          hearing={defenseHearing}
          lawsuit={mockLawsuit}
          cash={30000}
          onProposeSettlement={vi.fn()}
          onRejectSettlementAndGoToDefense={vi.fn()}
          onSelectDefenseArgument={onSelectDefense}
          onExecuteVerdict={vi.fn()}
        />
      );

      expect(screen.getByText(/Escolha da Tese de Defesa/i)).toBeInTheDocument();
      expect(screen.getByText(/Defesa Técnica, Cartões de Ponto/i)).toBeInTheDocument();
      expect(screen.getByText(/Apelo à Razoabilidade & Boa-fé/i)).toBeInTheDocument();
      expect(screen.getByText(/Contestação Contundente: Desídia/i)).toBeInTheDocument();

      const btnSustain = screen.getByText(/Sustentar Tese perante o Juiz/i);
      fireEvent.click(btnSustain);
      expect(onSelectDefense).toHaveBeenCalledWith('lawsuit-1', expect.objectContaining({ id: 'arg_documental' }));
    });

    it('sincroniza offerAmount ao abrir após montagem com lawsuit null e renderiza fase verdict', () => {
      const onProposeSettlement = vi.fn();
      const onExecuteVerdict = vi.fn();

      const { rerender } = render(
        <CourtHearingModal
          isOpen={false}
          onClose={vi.fn()}
          hearing={null}
          lawsuit={null}
          cash={30000}
          onProposeSettlement={onProposeSettlement}
          onRejectSettlementAndGoToDefense={vi.fn()}
          onSelectDefenseArgument={vi.fn()}
          onExecuteVerdict={onExecuteVerdict}
        />
      );

      rerender(
        <CourtHearingModal
          isOpen={true}
          onClose={vi.fn()}
          hearing={mockHearing}
          lawsuit={mockLawsuit}
          cash={30000}
          onProposeSettlement={onProposeSettlement}
          onRejectSettlementAndGoToDefense={vi.fn()}
          onSelectDefenseArgument={vi.fn()}
          onExecuteVerdict={onExecuteVerdict}
        />
      );

      const settleBtn = screen.getByRole('button', { name: /Oferecer Acordo/i });
      fireEvent.click(settleBtn);
      expect(onProposeSettlement).toHaveBeenCalledWith('lawsuit-1', expect.any(Number));
      expect(onProposeSettlement.mock.calls[0][1]).toBeGreaterThan(0);

      rerender(
        <CourtHearingModal
          isOpen={true}
          onClose={vi.fn()}
          hearing={{
            ...mockHearing,
            phase: 'verdict',
            judgeDialog: 'Condenação parcial em verbas rescisórias.',
          }}
          lawsuit={{
            ...mockLawsuit,
            verdict: {
              verdictType: 'procedente_parcial',
              indemnificationPaid: 4500,
              reinstated: false,
              judgeNotes: 'Condenação parcial em verbas rescisórias.',
            },
          }}
          cash={30000}
          onProposeSettlement={onProposeSettlement}
          onRejectSettlementAndGoToDefense={vi.fn()}
          onSelectDefenseArgument={vi.fn()}
          onExecuteVerdict={onExecuteVerdict}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /Cumprir Sentença/i }));
      expect(onExecuteVerdict).toHaveBeenCalledWith('lawsuit-1');
    });
  });
});
