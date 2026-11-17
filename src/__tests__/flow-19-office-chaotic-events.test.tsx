import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, {
  triggerOfficeEvent,
  dismissOfficeEvent,
  addNotification,
} from '@/Core/Redux/slices/gameSlice';
import employeeReducer, {
  applyTeamWideEffects,
  setInitialEmployees,
} from '@/Core/Redux/slices/employeeSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { OFFICE_CHAOTIC_EVENTS_CATALOG } from '@/Shared/Constants/officeEventsCatalog';
import { checkOfficeChaoticEvents } from '@/GameEngine/OfficeEvents/officeEventsEngine';
import { OfficeEventModal } from '@/UI/Components/organisms/OfficeEventModal';
import type { OfficeEvent, Employee } from '@/Shared/Types';
import type { RootState } from '@/Core/Redux/store';

// Helper para mockar colaborador CLT completo e estritamente tipado
const createMockEmployee = (overrides: Partial<Employee> = {}): Employee => ({
  id: 'emp-test-1',
  name: 'Carlos Silva',
  avatarSeed: 123,
  role: 'analista',
  department: 'Producao',
  salary: 3000,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: 'desk-1',
  morale: 50,
  energy: 60,
  productivity: 70,
  skills: {
    competence: 65,
    loyalty: 70,
    drama: 40,
    initiative: 55,
  },
  status: 'working',
  currentThought: 'Focado nas entregas do dia.',
  hiredAtDay: 1,
  relationshipIds: {},
  ...overrides,
});

describe('Flow 19: Office Chaotic Events & Dilemmas', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. VALIDAÇÃO DO CATÁLOGO DE EVENTOS CAÓTICOS (OFFICE_CHAOTIC_EVENTS_CATALOG)
  // =========================================================================
  describe('1. Catálogo de Eventos (OFFICE_CHAOTIC_EVENTS_CATALOG)', () => {
    it('deve conter pelo menos 10 eventos corporativos ricos e balanceados', () => {
      expect(OFFICE_CHAOTIC_EVENTS_CATALOG.length).toBeGreaterThanOrEqual(10);
    });

    it('cada evento deve possuir propriedades obrigatórias válidas (id, title, category, severity, icon, situationDescription, choices)', () => {
      const validSeverities = ['low', 'medium', 'high'];
      const validCategories = ['infra', 'equipe', 'operacao', 'fiscalizacao', 'cotidiano'];

      OFFICE_CHAOTIC_EVENTS_CATALOG.forEach((event) => {
        expect(event.id).toBeTruthy();
        expect(event.title).toBeTruthy();
        expect(validCategories).toContain(event.category);
        expect(validSeverities).toContain(event.severity);
        expect(event.icon).toBeTruthy();
        expect(event.situationDescription).toBeTruthy();
        expect(Array.isArray(event.choices)).toBe(true);
        expect(event.choices.length).toBeGreaterThanOrEqual(2);
      });
    });

    it('todas as escolhas de cada evento devem conter id, title, description, consequenceSummary e effects', () => {
      OFFICE_CHAOTIC_EVENTS_CATALOG.forEach((event) => {
        event.choices.forEach((choice) => {
          expect(choice.id).toBeTruthy();
          expect(choice.title).toBeTruthy();
          expect(choice.description).toBeTruthy();
          expect(choice.consequenceSummary).toBeTruthy();
          expect(typeof choice.effects).toBe('object');
        });
      });
    });

    it('não deve haver duplicidade de IDs entre eventos ou entre escolhas do mesmo evento', () => {
      const eventIds = new Set<string>();
      OFFICE_CHAOTIC_EVENTS_CATALOG.forEach((evt) => {
        expect(eventIds.has(evt.id)).toBe(false);
        eventIds.add(evt.id);

        const choiceIds = new Set<string>();
        evt.choices.forEach((c) => {
          expect(choiceIds.has(c.id)).toBe(false);
          choiceIds.add(c.id);
        });
      });
    });
  });

  // =========================================================================
  // 2. REDUCERS REDUX (gameSlice & employeeSlice)
  // =========================================================================
  describe('2. Reducers Redux', () => {
    it('triggerOfficeEvent: deve definir activeOfficeEvent e pausar o expediente (speed: 0)', () => {
      const sampleEvent = OFFICE_CHAOTIC_EVENTS_CATALOG[0];
      const store = configureStore({
        reducer: { game: gameReducer },
      });

      expect(store.getState().game.activeOfficeEvent).toBeNull();

      store.dispatch(triggerOfficeEvent(sampleEvent));

      const state = store.getState().game;
      expect(state.activeOfficeEvent).toEqual(sampleEvent);
      expect(state.speed).toBe(0);
    });

    it('dismissOfficeEvent: deve limpar activeOfficeEvent e registrar o histórico em resolvedOfficeEventsHistory', () => {
      const sampleEvent = OFFICE_CHAOTIC_EVENTS_CATALOG[0];
      const store = configureStore({
        reducer: { game: gameReducer },
      });

      store.dispatch(triggerOfficeEvent(sampleEvent));
      expect(store.getState().game.activeOfficeEvent).not.toBeNull();

      store.dispatch(dismissOfficeEvent({ eventId: sampleEvent.id, choiceId: sampleEvent.choices[0].id }));

      const state = store.getState().game;
      expect(state.activeOfficeEvent).toBeNull();
      expect(state.resolvedOfficeEventsHistory).toHaveLength(1);
      expect(state.resolvedOfficeEventsHistory[0]).toEqual({
        eventId: sampleEvent.id,
        choiceId: sampleEvent.choices[0].id,
        day: state.time.day,
        hour: state.time.hour,
      });
    });

    it('applyTeamWideEffects: deve aplicar deltas de moral, energia, produtividade e drama a todos os colaboradores com clamping [0, 100]', () => {
      const store = configureStore({
        reducer: { employee: employeeReducer },
      });

      const emp1 = createMockEmployee({ id: 'emp-1', morale: 50, energy: 40, productivity: 60, skills: { competence: 50, loyalty: 50, drama: 30, initiative: 50 } });
      const emp2 = createMockEmployee({ id: 'emp-2', morale: 95, energy: 10, productivity: 20, skills: { competence: 50, loyalty: 50, drama: 80, initiative: 50 } });
      store.dispatch(setInitialEmployees([emp1, emp2]));

      store.dispatch(
        applyTeamWideEffects({
          moraleDelta: 10,
          energyDelta: -20,
          productivityDelta: 15,
          dramaDelta: 15,
        })
      );

      const employees = store.getState().employee.employees;

      // emp1: morale 50+10=60, energy 40-20=20, productivity 60+15=75, drama 30+15=45
      expect(employees[0].morale).toBe(60);
      expect(employees[0].energy).toBe(20);
      expect(employees[0].productivity).toBe(75);
      expect(employees[0].skills.drama).toBe(45);

      // emp2: morale 95+10=100 (clamp), energy 10-20=0 (clamp), productivity 20+15=35, drama 80+15=95
      expect(employees[1].morale).toBe(100);
      expect(employees[1].energy).toBe(0);
      expect(employees[1].productivity).toBe(35);
      expect(employees[1].skills.drama).toBe(95);
    });
  });

  // =========================================================================
  // 3. MOTOR DE EVENTOS (checkOfficeChaoticEvents)
  // =========================================================================
  describe('3. Motor Procedural (checkOfficeChaoticEvents)', () => {
    const buildMockState = (overrides?: {
      game?: Partial<RootState['game']>;
      employee?: Partial<RootState['employee']>;
    }): RootState => {
      const store = configureStore({
        reducer: {
          game: gameReducer,
          company: companyReducer,
          finance: financeReducer,
          employee: employeeReducer,
          market: marketReducer,
        },
      });
      const baseState = store.getState();

      return {
        ...baseState,
        game: {
          ...baseState.game,
          dayPhase: 'working',
          speed: 1,
          time: { hour: 11, day: 2, month: 1, year: 1, totalDays: 2 },
          activeOfficeEvent: null,
          activeUrgentAlert: null,
          activeDialogue: null,
          resolvedOfficeEventsHistory: [],
          ...overrides?.game,
        },
        employee: {
          ...baseState.employee,
          employees: [createMockEmployee(), createMockEmployee({ id: 'emp-test-2' })],
          ...overrides?.employee,
        },
      };
    };

    it('não dispara evento se o jogo estiver pausado (speed: 0)', () => {
      const dispatch = vi.fn();
      const state = buildMockState({ game: { speed: 0, time: { hour: 11, day: 2, month: 1, year: 1, totalDays: 2 } } });

      checkOfficeChaoticEvents(dispatch, state);
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('não dispara evento se não estiver na fase working (ex: planning ou recap)', () => {
      const dispatch = vi.fn();
      const state = buildMockState({ game: { dayPhase: 'planning' } });

      checkOfficeChaoticEvents(dispatch, state);
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('não dispara evento se já houver activeOfficeEvent, activeUrgentAlert ou activeDialogue aberto', () => {
      const dispatch = vi.fn();
      const sampleEvt = OFFICE_CHAOTIC_EVENTS_CATALOG[0];

      // Já tem office event ativo
      checkOfficeChaoticEvents(dispatch, buildMockState({ game: { activeOfficeEvent: sampleEvt } }));
      expect(dispatch).not.toHaveBeenCalled();

      // Já tem diálogo ativo
      checkOfficeChaoticEvents(dispatch, buildMockState({
        game: {
          activeDialogue: {
            id: 'd-1',
            employeeId: 'emp-1',
            employeeName: 'Carlos',
            employeeRole: 'analista',
            avatarSeed: 1,
            triggerTrait: 'drama',
            situationText: 'Texto',
            choices: [],
          },
        },
      }));
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('não dispara evento fora dos horários propícios corporativos (11h, 14h ou 16h)', () => {
      const dispatch = vi.fn();
      const nonEventHours = [8, 9, 10, 12, 13, 15, 17, 18];

      nonEventHours.forEach((hour) => {
        const state = buildMockState({ game: { time: { hour, day: 2, month: 1, year: 1, totalDays: 2 } } });
        checkOfficeChaoticEvents(dispatch, state);
      });

      expect(dispatch).not.toHaveBeenCalled();
    });

    it('respeita o limite de no máximo 1 evento caótico por dia útil', () => {
      const dispatch = vi.fn();
      const currentDay = 3;
      const state = buildMockState({
        game: {
          time: { hour: 14, day: currentDay, month: 1, year: 1, totalDays: 3 },
          resolvedOfficeEventsHistory: [
            { eventId: 'evento_goteira', choiceId: 'opt_1', day: currentDay, hour: 11 },
          ],
        },
      });

      checkOfficeChaoticEvents(dispatch, state);
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('não dispara quando o sorteio probabilístico é superior a 35%', () => {
      const dispatch = vi.fn();
      vi.spyOn(Math, 'random').mockReturnValue(0.50); // 50% > 35%
      const state = buildMockState({ game: { time: { hour: 11, day: 2, month: 1, year: 1, totalDays: 2 } } });

      checkOfficeChaoticEvents(dispatch, state);
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('dispara evento com sucesso nos horários válidos quando roll <= 35%', () => {
      const dispatch = vi.fn();
      vi.spyOn(Math, 'random').mockReturnValue(0.15); // 15% <= 35%
      const state = buildMockState({ game: { time: { hour: 14, day: 5, month: 1, year: 1, totalDays: 5 } } });

      checkOfficeChaoticEvents(dispatch, state);

      expect(dispatch).toHaveBeenCalledTimes(2);
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: triggerOfficeEvent.type }));
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: addNotification.type }));
    });
  });

  // =========================================================================
  // 4. COMPONENTE VISUAL RETRÔ (OfficeEventModal)
  // =========================================================================
  describe('4. Componente Visual (OfficeEventModal)', () => {
    const sampleEvent: OfficeEvent = {
      id: 'evento_teste',
      title: 'Teste de Inundação na Copa',
      category: 'infra',
      severity: 'high',
      icon: '🌊',
      situationDescription: 'A tubulação da pia da copa estourou e há 5cm de água no piso.',
      choices: [
        {
          id: 'opt_1',
          title: 'Contratar Encanador Express',
          description: 'Reparar os canos imediatamente com profissional.',
          cost: 300,
          consequenceSummary: '-B$ 300 | Resolve na hora (+5 Moral)',
          effects: { cashDelta: -300, moraleDelta: 5 },
        },
        {
          id: 'opt_2',
          title: 'Usar Rodo e Deixar Vazando',
          description: 'Mandar a equipe passar rodo até o fim do dia.',
          cost: 0,
          consequenceSummary: 'Custo B$ 0 | Estresse e sujeira (-15 Moral)',
          effects: { moraleDelta: -15, cleanlinessDelta: -25 },
        },
      ],
    };

    it('não renderiza nada (null) quando event for null', () => {
      const { container } = render(
        <OfficeEventModal event={null} onSelectChoice={vi.fn()} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('renderiza título, descrição narrativa, severidade e ícone quando event não for nulo', () => {
      render(
        <OfficeEventModal event={sampleEvent} onSelectChoice={vi.fn()} />
      );

      expect(screen.getByText(/DILEMA DO ESCRITÓRIO: EVENTO CAÓTICO/i)).toBeInTheDocument();
      expect(screen.getByText('Teste de Inundação na Copa')).toBeInTheDocument();
      expect(screen.getByText(/A tubulação da pia da copa estourou/i)).toBeInTheDocument();
      expect(screen.getByText('CRÍTICO')).toBeInTheDocument();
    });

    it('renderiza as opções com títulos, custos e descrições', () => {
      render(
        <OfficeEventModal event={sampleEvent} onSelectChoice={vi.fn()} />
      );

      expect(screen.getByText('Contratar Encanador Express')).toBeInTheDocument();
      expect(screen.getByText('Usar Rodo e Deixar Vazando')).toBeInTheDocument();
      expect(screen.getByText(/Reparar os canos imediatamente/i)).toBeInTheDocument();
    });

    it('dispara onSelectChoice com a escolha exata clicada pelo jogador', () => {
      const onSelectChoice = vi.fn();
      render(
        <OfficeEventModal event={sampleEvent} onSelectChoice={onSelectChoice} />
      );

      const firstChoiceCard = screen.getByText('Contratar Encanador Express');
      fireEvent.click(firstChoiceCard);

      expect(onSelectChoice).toHaveBeenCalledTimes(1);
      expect(onSelectChoice).toHaveBeenCalledWith(sampleEvent.choices[0]);
    });

    it('renderiza badge de severidade correto para eventos de severidade moderada e cotidiana', () => {
      const mediumEvent: OfficeEvent = {
        ...sampleEvent,
        id: 'evt_med',
        severity: 'medium',
      };
      const { rerender } = render(
        <OfficeEventModal event={mediumEvent} onSelectChoice={vi.fn()} />
      );
      expect(screen.getByText('MODERADO')).toBeInTheDocument();

      const lowEvent: OfficeEvent = {
        ...sampleEvent,
        id: 'evt_low',
        severity: 'low',
      };
      rerender(
        <OfficeEventModal event={lowEvent} onSelectChoice={vi.fn()} />
      );
      expect(screen.getByText('COTIDIANO')).toBeInTheDocument();
    });
  });
});
