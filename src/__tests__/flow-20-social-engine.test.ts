import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import employeeReducer, {
  applySocialEventEffects,
  applySocialInteraction,
  hireEmployee,
  loadEmployeeState,
  setInitialEmployees,
  updateEmployeeRelationship,
  type EmployeeState,
} from '@/Core/Redux/slices/employeeSlice';
import { processHourlySocial, checkSocialEvents } from '@/GameEngine/Social/socialEngine';
import { OFFICE_SOCIAL_EVENTS_CATALOG } from '@/Shared/Constants/officeEventsCatalog';
import type { Employee } from '@/Shared/Types';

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

const createLegacyEmployee = (
  id: string,
  name: string,
  relationshipIds: Employee['relationshipIds'],
): Employee => ({
  id,
  name,
  avatarSeed: 1,
  role: 'analista',
  department: 'Geral',
  salary: 4_000,
  contractType: 'CLT',
  needsWorkstation: true,
  workstationId: null,
  morale: 70,
  energy: 70,
  productivity: 70,
  skills: {
    competence: 70,
    loyalty: 70,
    drama: 30,
    initiative: 50,
  },
  status: 'working',
  currentThought: 'Trabalhando.',
  hiredAtDay: 1,
  relationshipIds,
});

type EmployeeOverrides = Omit<Partial<Employee>, 'skills'> & {
  skills?: Partial<Employee['skills']>;
};

const createEmployee = (
  id: string,
  name: string,
  overrides: EmployeeOverrides = {},
): Employee => {
  const employee = createLegacyEmployee(id, name, overrides.relationshipIds ?? {});

  return {
    ...employee,
    relationshipScores: {},
    ...overrides,
    skills: {
      ...employee.skills,
      ...overrides.skills,
    },
  };
};

const createState = (...employees: Employee[]): EmployeeState => ({
  employees,
  candidates: [],
  lawsuits: [],
});

describe('Fluxo 20: Motor social', () => {
  it('normaliza scores ausentes de save legado sem perder relações existentes', () => {
    const legacyState: EmployeeState = {
      employees: [
        createLegacyEmployee('emp-1', 'Ana', { 'emp-2': 'amigo' }),
        createLegacyEmployee('emp-2', 'Bruno', { 'emp-1': 'amigo' }),
      ],
      candidates: [],
      lawsuits: [],
    };

    const loadedState = employeeReducer(undefined, loadEmployeeState(legacyState));

    expect(loadedState.employees[0].relationshipIds).toEqual({ 'emp-2': 'amigo' });
    expect(loadedState.employees[1].relationshipIds).toEqual({ 'emp-1': 'amigo' });
    expect(loadedState.employees[0].relationshipScores).toEqual({});
    expect(loadedState.employees[1].relationshipScores).toEqual({});

    const firstSocialScore = loadedState.employees[0].relationshipScores?.['emp-2'] ?? 0;
    expect(firstSocialScore).toBe(0);
  });

  it('atualiza score e classificação simetricamente ao cruzar o limite de amizade', () => {
    const state = createState(
      createEmployee('joao', 'João', {
        relationshipIds: { maria: 'neutro' },
        relationshipScores: { maria: 34 },
      }),
      createEmployee('maria', 'Maria', {
        relationshipIds: { joao: 'neutro' },
        relationshipScores: { joao: 34 },
      }),
    );

    const nextState = employeeReducer(state, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'maria',
      scoreDelta: 2,
    }));

    expect(nextState.employees[0].relationshipScores?.maria).toBe(36);
    expect(nextState.employees[1].relationshipScores?.joao).toBe(36);
    expect(nextState.employees[0].relationshipIds.maria).toBe('amigo');
    expect(nextState.employees[1].relationshipIds.joao).toBe('amigo');
  });

  it('ignora auto-relação e IDs inválidos sem alterar o estado', () => {
    const state = createState(createEmployee('joao', 'João'));

    const selfRelationshipState = employeeReducer(state, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'joao',
      scoreDelta: 10,
    }));
    const invalidRelationshipState = employeeReducer(state, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'inexistente',
      scoreDelta: 10,
    }));

    expect(selfRelationshipState).toBe(state);
    expect(invalidRelationshipState).toBe(state);
  });

  it('limita scores simétricos ao intervalo de -100 a 100', () => {
    const state = createState(
      createEmployee('joao', 'João', {
        relationshipIds: { maria: 'amigo' },
        relationshipScores: { maria: 95 },
      }),
      createEmployee('maria', 'Maria', {
        relationshipIds: { joao: 'amigo' },
        relationshipScores: { joao: 95 },
      }),
    );

    const upperState = employeeReducer(state, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'maria',
      scoreDelta: 20,
    }));
    const lowerState = employeeReducer(upperState, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'maria',
      scoreDelta: -250,
    }));

    expect(upperState.employees.map((employee) => employee.relationshipScores)).toEqual([
      { maria: 100 },
      { joao: 100 },
    ]);
    expect(lowerState.employees.map((employee) => employee.relationshipScores)).toEqual([
      { maria: -100 },
      { joao: -100 },
    ]);
    expect(lowerState.employees.map((employee) => employee.relationshipIds)).toEqual([
      { maria: 'rival' },
      { joao: 'rival' },
    ]);
  });

  it('preserva romance durante atualização de score sem conversão explícita', () => {
    const state = createState(
      createEmployee('joao', 'João', {
        relationshipIds: { maria: 'romance' },
        relationshipScores: { maria: 10 },
      }),
      createEmployee('maria', 'Maria', {
        relationshipIds: { joao: 'romance' },
        relationshipScores: { joao: 10 },
      }),
    );

    const nextState = employeeReducer(state, updateEmployeeRelationship({
      employeeId: 'joao',
      otherEmployeeId: 'maria',
      scoreDelta: 1,
    }));

    expect(nextState.employees.map((employee) => employee.relationshipIds)).toEqual([
      { maria: 'romance' },
      { joao: 'romance' },
    ]);
  });

  it('aplica interação somente ao par e limita todos os atributos sociais', () => {
    const state = createState(
      createEmployee('joao', 'João', {
        morale: 95,
        energy: 95,
        productivity: 95,
        skills: { drama: 95 },
        relationshipIds: { maria: 'neutro' },
        relationshipScores: { maria: 0 },
      }),
      createEmployee('maria', 'Maria', {
        morale: 5,
        energy: 5,
        productivity: 5,
        skills: { drama: 5 },
        relationshipIds: { joao: 'neutro' },
        relationshipScores: { joao: 0 },
      }),
      createEmployee('carla', 'Carla', {
        morale: 50,
        energy: 50,
        productivity: 50,
        skills: { drama: 50 },
      }),
    );

    const upperState = employeeReducer(state, applySocialInteraction({
      employeeIds: ['joao', 'maria'],
      moraleDelta: 10,
      energyDelta: 10,
      productivityDelta: 10,
      dramaDelta: 10,
      scoreDelta: 2,
      thought: 'Boa conversa na copa.',
    }));
    const lowerState = employeeReducer(upperState, applySocialInteraction({
      employeeIds: ['joao', 'maria'],
      moraleDelta: -30,
      energyDelta: -30,
      productivityDelta: -30,
      dramaDelta: -30,
      scoreDelta: -2,
      thought: 'A conversa azedou.',
    }));

    expect(upperState.employees[0]).toMatchObject({
      morale: 100,
      energy: 100,
      productivity: 100,
      skills: { drama: 100 },
      currentThought: 'Boa conversa na copa.',
    });
    expect(lowerState.employees[1]).toMatchObject({
      morale: 0,
      energy: 0,
      productivity: 0,
      skills: { drama: 0 },
      currentThought: 'A conversa azedou.',
    });
    expect(lowerState.employees[0].currentThought).toBe('A conversa azedou.');
    expect(lowerState.employees[2]).toEqual(state.employees[2]);
  });

  it('aplica efeitos direcionados e relação explícita somente aos envolvidos', () => {
    const state = createState(
      createEmployee('joao', 'João', {
        morale: 98,
        relationshipIds: { maria: 'neutro' },
        relationshipScores: { maria: 10 },
      }),
      createEmployee('maria', 'Maria', {
        morale: 98,
        relationshipIds: { joao: 'neutro' },
        relationshipScores: { joao: 10 },
      }),
      createEmployee('carla', 'Carla', { morale: 40 }),
    );

    const nextState = employeeReducer(state, applySocialEventEffects({
      actorEmployeeId: 'joao',
      targetEmployeeId: 'maria',
      moraleDelta: 5,
      relationshipScoreDelta: 3,
      relationshipKind: 'romance',
      thought: 'Uma relação mudou durante o evento.',
    }));

    expect(nextState.employees[0]).toMatchObject({
      morale: 100,
      relationshipIds: { maria: 'romance' },
      relationshipScores: { maria: 13 },
      currentThought: 'Uma relação mudou durante o evento.',
    });
    expect(nextState.employees[1]).toMatchObject({
      morale: 100,
      relationshipIds: { joao: 'romance' },
      relationshipScores: { joao: 13 },
      currentThought: 'Uma relação mudou durante o evento.',
    });
    expect(nextState.employees[2]).toEqual(state.employees[2]);
  });

  it('não cria relação quando evento direcionado não possui efeitos relacionais', () => {
    const state = createState(
      createEmployee('joao', 'João'),
      createEmployee('maria', 'Maria'),
    );

    const nextState = employeeReducer(state, applySocialEventEffects({
      actorEmployeeId: 'joao',
      targetEmployeeId: 'maria',
      moraleDelta: 5,
      thought: 'O evento afetou apenas a moral.',
    }));

    expect(nextState.employees[0]).toMatchObject({
      morale: 75,
      currentThought: 'O evento afetou apenas a moral.',
    });
    expect(nextState.employees[1]).toMatchObject({
      morale: 75,
      currentThought: 'O evento afetou apenas a moral.',
    });
    expect(nextState.employees[0].relationshipIds).toEqual({});
    expect(nextState.employees[0].relationshipScores).toEqual({});
    expect(nextState.employees[1].relationshipIds).toEqual({});
    expect(nextState.employees[1].relationshipScores).toEqual({});
  });

  it('processHourlySocial bloqueia quando pausado ou com modal ativo e processa apenas um par por hora', () => {
    const empA = createEmployee('emp-a', 'Alice', {
      status: 'coffee',
      morale: 50,
      energy: 50,
      relationshipIds: { 'emp-b': 'amigo', 'emp-c': 'amigo' },
      relationshipScores: { 'emp-b': 40, 'emp-c': 40 },
    });
    const empB = createEmployee('emp-b', 'Beto', {
      status: 'gossiping',
      morale: 50,
      energy: 50,
      relationshipIds: { 'emp-a': 'amigo', 'emp-c': 'amigo' },
      relationshipScores: { 'emp-a': 40, 'emp-c': 40 },
    });
    const empC = createEmployee('emp-c', 'Caio', {
      status: 'coffee',
      morale: 50,
      energy: 50,
      relationshipIds: { 'emp-a': 'amigo', 'emp-b': 'amigo' },
      relationshipScores: { 'emp-a': 40, 'emp-b': 40 },
    });

    const store = createTestStore();
    store.dispatch(setInitialEmployees([empA, empB, empC]));

    // Paused (speed 0) -> blocked
    processHourlySocial(store.dispatch, store.getState(), () => 0);
    expect(store.getState().employee.employees[0].morale).toBe(50);

    // Working + speed 1 -> processes first deterministic pair (emp-a & emp-b), not emp-c
    const workingState = {
      ...store.getState(),
      game: { ...store.getState().game, speed: 1 as const, dayPhase: 'working' as const },
    };
    processHourlySocial(store.dispatch, workingState, () => 0);

    const updated = store.getState().employee.employees;
    expect(updated.find((e) => e.id === 'emp-a')?.morale).toBe(52);
    expect(updated.find((e) => e.id === 'emp-b')?.morale).toBe(52);
    expect(updated.find((e) => e.id === 'emp-c')?.morale).toBe(50);
  });

  it('processHourlySocial não aplica efeito direto em pares neutros', () => {
    const empA = createEmployee('emp-a', 'Alice', { status: 'coffee', morale: 50 });
    const empB = createEmployee('emp-b', 'Beto', { status: 'coffee', morale: 50 });
    const store = createTestStore();
    store.dispatch(setInitialEmployees([empA, empB]));

    const workingState = {
      ...store.getState(),
      game: { ...store.getState().game, speed: 1 as const, dayPhase: 'working' as const },
    };
    processHourlySocial(store.dispatch, workingState, () => 0);

    expect(store.getState().employee.employees[0].morale).toBe(50);
    expect(store.getState().employee.employees[1].morale).toBe(50);
  });

  it('checkSocialEvents dispara evento social com socialContext e catálogo possui 3 eventos válidos', () => {
    expect(OFFICE_SOCIAL_EVENTS_CATALOG).toHaveLength(3);
    const ids = new Set(OFFICE_SOCIAL_EVENTS_CATALOG.map((e) => e.id));
    expect(ids.size).toBe(3);
    OFFICE_SOCIAL_EVENTS_CATALOG.forEach((evt) => {
      expect(evt.choices.length).toBeGreaterThanOrEqual(2);
    });

    const store = createTestStore();
    store.dispatch(
      setInitialEmployees([
        createEmployee('emp-a', 'Alice', { status: 'coffee' }),
        createEmployee('emp-b', 'Beto', { status: 'gossiping' }),
      ])
    );

    const workingState = {
      ...store.getState(),
      game: { ...store.getState().game, speed: 1 as const, dayPhase: 'working' as const },
    };
    checkSocialEvents(store.dispatch, workingState, () => 0);

    const activeEvt = store.getState().game.activeOfficeEvent;
    expect(activeEvt).not.toBeNull();
    expect(activeEvt?.socialContext).toEqual({
      actorEmployeeId: 'emp-a',
      targetEmployeeId: 'emp-b',
      relationshipKind: 'neutro',
    });
  });

  it('inicializa mapas sociais neutros em setInitialEmployees e hireEmployee', () => {
    const emp1 = createEmployee('emp-1', 'Ana');
    const emp2 = createEmployee('emp-2', 'Bruno');
    const initial = employeeReducer(
      { employees: [], candidates: [emp2], lawsuits: [] },
      setInitialEmployees([emp1])
    );
    expect(initial.employees[0].relationshipIds).toEqual({});

    const afterHire = employeeReducer(
      initial,
      hireEmployee({ candidateId: 'emp-2', workstationId: 'ws-1', day: 1 })
    );
    expect(afterHire.employees[0].relationshipIds['emp-2']).toBe('neutro');
    expect(afterHire.employees[0].relationshipScores?.['emp-2']).toBe(0);
    expect(afterHire.employees[1].relationshipIds['emp-1']).toBe('neutro');
    expect(afterHire.employees[1].relationshipScores?.['emp-1']).toBe(0);
  });

  it('processHourlySocial ignora pares neutros/gerentes de filial e aplica efeitos de rivalidade', () => {
    const empA = createEmployee('emp-a', 'Alice', { status: 'coffee', morale: 50 });
    const empB = createEmployee('emp-b', 'Beto', { status: 'coffee', morale: 50 });
    const empC = createEmployee('emp-c', 'Caio', {
      status: 'coffee',
      morale: 60,
      relationshipIds: { 'emp-d': 'rival' },
      relationshipScores: { 'emp-d': -40 },
    });
    const empD = createEmployee('emp-d', 'Duda', {
      status: 'gossiping',
      morale: 60,
      relationshipIds: { 'emp-c': 'rival' },
      relationshipScores: { 'emp-c': -40 },
    });

    const store = createTestStore();
    store.dispatch(setInitialEmployees([empA, empB, empC, empD]));

    const workingState = {
      ...store.getState(),
      game: { ...store.getState().game, speed: 1 as const, dayPhase: 'working' as const },
    };
    processHourlySocial(store.dispatch, workingState, () => 0);

    // Par neutro emp-a/emp-b não bloqueia par rival emp-c/emp-d
    const updated = store.getState().employee.employees;
    expect(updated.find((e) => e.id === 'emp-c')?.morale).toBe(57);
    expect(updated.find((e) => e.id === 'emp-d')?.morale).toBe(57);
  });
});
