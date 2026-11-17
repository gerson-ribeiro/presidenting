import { describe, it, expect, vi, beforeEach } from 'vitest';
import employeeReducer, {
  clearEmployeesAtEndOfDay,
  resetEmployeesForPlanningPhase,
  triggerEmployeeArrivals,
  updateEmployeeStats,
  type EmployeeState,
} from '@/Core/Redux/slices/employeeSlice';
import { endDay } from '@/Core/Redux/slices/gameSlice';
import { checkProceduralDialogues } from '@/GameEngine/Dialogue/proceduralDialogue';
import type { Employee, Workstation, ActiveDialogue } from '@/Shared/Types';

const mockWorkstation: Workstation = {
  id: 'desk-1',
  roomName: 'Operações',
  name: 'Mesa 1',
  assignedEmployeeId: 'emp-1',
  isBroken: false,
  qualityLevel: 2,
  computerType: 'desktop',
  computerModel: 'Workstation Pro',
  ramGb: 16,
  storage: '512GB SSD',
  os: 'Windows',
};

const mockBasicWorkstation: Workstation = {
  id: 'desk-basic',
  roomName: 'Operações',
  name: 'Mesa Básica',
  assignedEmployeeId: 'emp-basic',
  isBroken: false,
  qualityLevel: 1,
  computerType: 'desktop',
  computerModel: 'PC Econômico',
  ramGb: 4,
  storage: '256GB HDD',
  os: 'Linux',
};

const createMockEmployee = (id: string, name: string, status: Employee['status'] = 'working', workstationId = 'desk-1'): Employee => ({
  id,
  name,
  avatarSeed: 42,
  role: 'analista',
  department: 'Producao',
  salary: 2500,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId,
  morale: 65,
  energy: 80,
  productivity: 70,
  skills: {
    competence: 75,
    loyalty: 80,
    drama: 30,
    initiative: 60,
  },
  status,
  currentThought: 'Focado nas entregas corporativas.',
  hiredAtDay: 1,
  relationshipIds: {},
});

describe('Fluxo 14: Esvaziamento no Encerramento do Dia & Motor Rico de Eventos Procedurais', () => {
  describe('Correção de Bug: Saída dos Colaboradores e Esvaziamento da Copa no Fim do Dia', () => {
    let initialState: EmployeeState;

    beforeEach(() => {
      initialState = {
        employees: [
          createMockEmployee('emp-1', 'Ana Paula', 'working'),
          createMockEmployee('emp-2', 'Bruno Lima', 'coffee'),
          createMockEmployee('emp-3', 'Carlos Eduardo', 'slacking'),
        ],
        candidates: [],
        lawsuits: [],
      };
    });

    it('clearEmployeesAtEndOfDay deve remover todos os funcionários da copa e mesas para not_arrived', () => {
      const state = employeeReducer(initialState, clearEmployeesAtEndOfDay());

      // Nenhum colaborador pode estar em coffee, slacking ou working
      const inOffice = state.employees.filter((e) => e.status !== 'not_arrived');
      expect(inOffice).toHaveLength(0);

      // Todos devem estar com status not_arrived e pensamento de volta para casa
      state.employees.forEach((emp) => {
        expect(emp.status).toBe('not_arrived');
        expect(emp.currentThought).toContain('Expediente encerrado');
      });
    });

    it('action endDay deve disparar esvaziamento total via extraReducers', () => {
      const state = employeeReducer(
        initialState,
        endDay({
          day: 1,
          month: 1,
          grossRevenue: 5000,
          operatingExpenses: 2000,
          netProfit: 3000,
          unitsSold: 20,
          incidentsCount: 0,
          moraleAverage: 70,
          notableEvent: 'Dia produtivo',
        })
      );

      const inCoffee = state.employees.filter((e) => e.status === 'coffee');
      expect(inCoffee).toHaveLength(0);
      state.employees.forEach((emp) => {
        expect(emp.status).toBe('not_arrived');
      });
    });

    it('resetEmployeesForPlanningPhase deve manter o escritório 100% vazio antes da chegada matinal', () => {
      const state = employeeReducer(initialState, resetEmployeesForPlanningPhase());

      // Ninguém pode estar na copa antes do início do expediente
      const inCoffee = state.employees.filter((e) => e.status === 'coffee');
      expect(inCoffee).toHaveLength(0);

      state.employees.forEach((emp) => {
        expect(emp.status).toBe('not_arrived');
        expect(emp.currentThought).toBe('A caminho da empresa...');
      });
    });

    it('triggerEmployeeArrivals deve alocar os colaboradores de volta às mesas quando o expediente inicia', () => {
      // Começa no planejamento vazio
      let state = employeeReducer(initialState, resetEmployeesForPlanningPhase());
      expect(state.employees.every((e) => e.status === 'not_arrived')).toBe(true);

      // Inicia expediente
      state = employeeReducer(state, triggerEmployeeArrivals());
      expect(state.employees.every((e) => e.status === 'working')).toBe(true);
      expect(state.employees[0].currentThought).toContain('Bati o ponto');
    });
  });

  describe('updateEmployeeStats: Atualização Consolidada de Atributos', () => {
    it('deve atualizar moral, produtividade, lealdade e drama com limites 0-100', () => {
      const baseState: EmployeeState = {
        employees: [createMockEmployee('emp-1', 'Ana Paula', 'working')],
        candidates: [],
        lawsuits: [],
      };

      const state = employeeReducer(
        baseState,
        updateEmployeeStats({
          employeeId: 'emp-1',
          moraleDelta: 20,
          productivityDelta: 15,
          loyaltyDelta: -10,
          dramaDelta: -15,
          competenceDelta: 5,
        })
      );

      const emp = state.employees[0];
      expect(emp.morale).toBe(85); // 65 + 20
      expect(emp.productivity).toBe(85); // 70 + 15
      expect(emp.skills.loyalty).toBe(70); // 80 - 10
      expect(emp.skills.drama).toBe(15); // 30 - 15
      expect(emp.skills.competence).toBe(80); // 75 + 5
    });
  });

  describe('checkProceduralDialogues: Geração de Eventos Ricos e Variados', () => {
    it('deve gerar evento de TI com opção Investigativa adaptada a hardware defasado', () => {
      // Força roll para evento (<= 20) e categoria TI (< 30)
      vi.spyOn(Math, 'random').mockReturnValue(0.05);

      const empBasic = createMockEmployee('emp-basic', 'Lucas Dev', 'working', 'desk-basic');
      const empTI = createMockEmployee('emp-ti', 'Danilo TI', 'working', 'desk-ti');
      empTI.department = 'TI';

      const mockDispatch = vi.fn();
      const mockState: any = {
        game: {
          activeDialogue: null,
          time: { day: 1, hour: 11 },
          dayPhase: 'working',
          workshift: { startHour: 8, endHour: 18 },
        },
        employee: { employees: [empBasic, empTI] },
        company: { workstations: [mockBasicWorkstation], products: [] },
        finance: { cash: 10000 },
      };

      checkProceduralDialogues(mockDispatch, mockState);

      expect(mockDispatch).toHaveBeenCalled();
      const action = mockDispatch.mock.calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
      expect(action).toBeDefined();
      if (!action) throw new Error('action not found');

      const dialogue: ActiveDialogue = action[0].payload;
      expect(dialogue.triggerTrait).toBe('it_support');
      expect(dialogue.situationText).toContain('Lucas Dev');
      expect(dialogue.situationText).toMatch(/PC Econômico|4GB de RAM|Linux/i);

      // Opção Investigativa com laudo de hardware defasado por TI interno
      const auditChoice = dialogue.choices.find((c) => c.tone === '[Investigativo]');
      expect(auditChoice).toBeDefined();
      expect(auditChoice?.consequenceSummary).toContain('hardware defasado');
      expect(auditChoice?.effects.moraleDelta).toBe(15);
      expect(auditChoice?.effects.loyaltyDelta).toBe(10);
    });

    it('deve gerar evento de TI flagrando jogos quando o hardware for potente', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.05);

      const empPro = createMockEmployee('emp-pro', 'Fernanda Pro', 'working', 'desk-1');
      const empTI = createMockEmployee('emp-ti', 'Danilo TI', 'working', 'desk-ti');
      empTI.department = 'TI';

      const mockDispatch = vi.fn();
      const mockState: any = {
        game: {
          activeDialogue: null,
          time: { day: 1, hour: 11 },
          dayPhase: 'working',
          workshift: { startHour: 8, endHour: 18 },
        },
        employee: { employees: [empPro, empTI] },
        company: { workstations: [mockWorkstation], products: [] },
        finance: { cash: 10000 },
      };

      checkProceduralDialogues(mockDispatch, mockState);

      const action = mockDispatch.mock.calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
      expect(action).toBeDefined();
      if (!action) throw new Error('action not found');
      const dialogue: ActiveDialogue = action[0].payload;

      const auditChoice = dialogue.choices.find((c) => c.tone === '[Investigativo]');
      expect(auditChoice).toBeDefined();
      expect(auditChoice?.consequenceSummary).toContain('jogos e vídeos em segundo plano');
      expect(auditChoice?.effects.productivityDelta).toBe(20);
      expect(auditChoice?.effects.dramaDelta).toBe(-15);
    });

    it('deve gerar opção de visita técnica avulsa (-R$ 350) quando não houver TI interno nem terceirizada', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.05);

      const empBasic = createMockEmployee('emp-basic', 'Lucas Dev', 'working', 'desk-basic');
      const mockDispatch = vi.fn();
      const mockState: any = {
        game: {
          activeDialogue: null,
          time: { day: 1, hour: 11 },
          dayPhase: 'working',
          workshift: { startHour: 8, endHour: 18 },
        },
        employee: { employees: [empBasic] }, // Sem funcionário de TI
        company: { workstations: [mockBasicWorkstation], products: [], itSupportService: 'none' },
        finance: { cash: 10000 },
      };

      checkProceduralDialogues(mockDispatch, mockState);

      const action = mockDispatch.mock.calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
      expect(action).toBeDefined();
      if (!action) throw new Error('action not found');
      const dialogue: ActiveDialogue = action[0].payload;

      const auditChoice = dialogue.choices.find((c) => c.tone === '[Investigativo]');
      expect(auditChoice).toBeDefined();
      expect(auditChoice?.text).toContain('visita técnica avulsa');
      expect(auditChoice?.effects.cashDelta).toBe(-350);
      expect(auditChoice?.consequenceSummary).toContain('hardware defasado');
    });

    it('deve gerar evento de Contrato Comercial quando categoryRoll estiver na faixa de contratos', () => {
      // roll = 0.10 (<= 20 para disparar evento), categoryRoll = 0.40 (entre 30 e 55 para contrato)
      let callCount = 0;
      vi.spyOn(Math, 'random').mockImplementation(() => {
        callCount++;
        if (callCount === 1) return 0.10; // disparar evento
        if (callCount === 2) return 0.01; // selecionar empregado
        if (callCount === 3) return 0.40; // categoryRoll: 40 => Contrato comercial
        if (callCount === 4) return 0.80; // subContract: client_discount
        return 0.5;
      });

      const empSales = createMockEmployee('emp-sales', 'Marcos Vendedor', 'working', 'desk-1');
      const mockDispatch = vi.fn();
      const mockState: any = {
        game: {
          activeDialogue: null,
          time: { day: 1, hour: 14 },
          dayPhase: 'working',
          workshift: { startHour: 8, endHour: 18 },
        },
        employee: { employees: [empSales] },
        company: { workstations: [mockWorkstation], products: [{ id: 'p1', name: 'Software ERP' }] },
        finance: { cash: 10000 },
      };

      checkProceduralDialogues(mockDispatch, mockState);

      const action = mockDispatch.mock.calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
      expect(action).toBeDefined();
      if (!action) throw new Error('action not found');

      const dialogue: ActiveDialogue = action[0].payload;
      expect(dialogue.triggerTrait).toBe('contract');
      expect(dialogue.situationText).toMatch(/contrato|desconto/i);

      // Deve ter opções com consequências em caixa
      const pragChoice = dialogue.choices.find((c) => c.tone === '[Pragmático]');
      expect(pragChoice).toBeDefined();
      expect(pragChoice?.effects.cashDelta).toBeGreaterThan(0);
    });

    it('deve gerar evento de Comédia Corporativa / Slice of Life na faixa correspondente', () => {
      let callCount = 0;
      vi.spyOn(Math, 'random').mockImplementation(() => {
        callCount++;
        if (callCount === 1) return 0.10; // disparar evento
        if (callCount === 2) return 0.01; // selecionar empregado
        if (callCount === 3) return 0.65; // categoryRoll: 65 => Comédia corporativa
        if (callCount === 4) return 0.01; // comedyIndex: 0 => Peixe no microondas
        return 0.5;
      });

      const emp = createMockEmployee('emp-fun', 'Juliana Lima', 'working', 'desk-1');
      const mockDispatch = vi.fn();
      const mockState: any = {
        game: {
          activeDialogue: null,
          time: { day: 1, hour: 15 },
          dayPhase: 'working',
          workshift: { startHour: 8, endHour: 18 },
        },
        employee: { employees: [emp] },
        company: { workstations: [mockWorkstation], products: [] },
        finance: { cash: 10000 },
      };

      checkProceduralDialogues(mockDispatch, mockState);

      const action = mockDispatch.mock.calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
      expect(action).toBeDefined();
      if (!action) throw new Error('action not found');

      const dialogue: ActiveDialogue = action[0].payload;
      expect(dialogue.triggerTrait).toBe('corporate_slice_of_life');
      expect(dialogue.situationText).toMatch(/micro-ondas|tilápia|camarão/i);
    });
  });
});
