import { describe, expect, it } from 'vitest';
import employeeReducer, {
  applySocialEventEffects,
  applySocialInteraction,
  loadEmployeeState,
  updateEmployeeRelationship,
  type EmployeeState,
} from '@/Core/Redux/slices/employeeSlice';
import type { Employee } from '@/Shared/Types';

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
});
