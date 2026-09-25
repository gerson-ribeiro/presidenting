import { describe, expect, it } from 'vitest';
import employeeReducer, {
  loadEmployeeState,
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
});
