import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  DepartmentType,
  Employee,
  EmployeeDailyTask,
  Lawsuit,
  RelationshipKind,
} from '@/Shared/Types';

export interface EmployeeState {
  employees: Employee[];
  candidates: Employee[];
  lawsuits: Lawsuit[];
}

const initialEmployees: Employee[] = [
  {
    id: 'emp-1',
    name: 'Roberto Silva',
    avatarSeed: 1,
    role: 'auxiliar',
    department: 'Producao',
    salary: 1850.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: 'desk-1',
    morale: 80,
    energy: 90,
    productivity: 75,
    skills: {
      competence: 65,
      loyalty: 80,
      drama: 25,
      initiative: 40,
    },
    status: 'not_arrived',
    currentThought: 'A caminho da empresa...',
    hiredAtDay: 1,
    relationshipIds: {},
  },
  {
    id: 'emp-2',
    name: 'Juliana Costa',
    avatarSeed: 2,
    role: 'assistente',
    department: 'Vendas',
    salary: 2200.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: 'desk-2',
    morale: 85,
    energy: 95,
    productivity: 80,
    skills: {
      competence: 72,
      loyalty: 85,
      drama: 35,
      initiative: 60,
    },
    status: 'not_arrived',
    currentThought: 'Aguardando o início do expediente corporativo.',
    hiredAtDay: 1,
    relationshipIds: {},
  },
];

const initialCandidates: Employee[] = [
  {
    id: 'cand-1',
    name: 'Marcos Vinicius',
    avatarSeed: 3,
    role: 'estagiario',
    department: 'Geral',
    salary: 1100.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 95,
    energy: 100,
    productivity: 50,
    skills: {
      competence: 45,
      loyalty: 90,
      drama: 15,
      initiative: 30,
    },
    status: 'working',
    currentThought: 'Empolgado para aprender sobre o mercado!',
    hiredAtDay: 0,
    relationshipIds: {},
  },
  {
    id: 'cand-2',
    name: 'Camila Fernandes',
    avatarSeed: 4,
    role: 'analista',
    department: 'Financeiro',
    salary: 3800.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 75,
    energy: 85,
    productivity: 88,
    skills: {
      competence: 85,
      loyalty: 70,
      drama: 45,
      initiative: 75,
    },
    status: 'working',
    currentThought: 'Procurando uma empresa com boa governança.',
    hiredAtDay: 0,
    relationshipIds: {},
  },
  {
    id: 'cand-3',
    name: 'Eduardo Lima',
    avatarSeed: 5,
    role: 'coordenador',
    department: 'RH',
    salary: 4500.0,
    contractType: 'CLT',
    needsWorkstation: true,
    workstationId: null,
    morale: 80,
    energy: 80,
    productivity: 82,
    skills: {
      competence: 80,
      loyalty: 75,
      drama: 50,
      initiative: 80,
    },
    status: 'working',
    currentThought: 'Pronto para estruturar os processos de pessoas.',
    hiredAtDay: 0,
    relationshipIds: {},
  },
];

const initialState: EmployeeState = {
  employees: initialEmployees,
  candidates: initialCandidates,
  lawsuits: [],
};

interface EmployeeSocialDeltas {
  moraleDelta?: number;
  energyDelta?: number;
  productivityDelta?: number;
  dramaDelta?: number;
}

const clamp = (value: number, min: number, max: number): number => (
  Math.max(min, Math.min(max, value))
);

const classifyRelationship = (score: number): RelationshipKind => {
  if (score >= 35) return 'amigo';
  if (score <= -35) return 'rival';
  return 'neutro';
};

const applyEmployeeSocialDeltas = (
  employee: Employee,
  deltas: EmployeeSocialDeltas,
): void => {
  if (deltas.moraleDelta !== undefined) {
    employee.morale = clamp(employee.morale + deltas.moraleDelta, 0, 100);
  }
  if (deltas.energyDelta !== undefined) {
    employee.energy = clamp(employee.energy + deltas.energyDelta, 0, 100);
  }
  if (deltas.productivityDelta !== undefined) {
    employee.productivity = clamp(employee.productivity + deltas.productivityDelta, 0, 100);
  }
  if (deltas.dramaDelta !== undefined) {
    employee.skills.drama = clamp(employee.skills.drama + deltas.dramaDelta, 0, 100);
  }
};

const updateRelationshipPair = (
  employee: Employee,
  otherEmployee: Employee,
  scoreDelta = 0,
  relationshipKind?: RelationshipKind,
): void => {
  const currentScore = employee.relationshipScores?.[otherEmployee.id]
    ?? otherEmployee.relationshipScores?.[employee.id]
    ?? 0;
  const currentKind = employee.relationshipIds[otherEmployee.id]
    ?? otherEmployee.relationshipIds[employee.id]
    ?? 'neutro';
  const nextScore = clamp(currentScore + scoreDelta, -100, 100);
  const nextKind = relationshipKind
    ?? (currentKind === 'romance' ? 'romance' : classifyRelationship(nextScore));

  employee.relationshipScores ??= {};
  otherEmployee.relationshipScores ??= {};
  employee.relationshipScores[otherEmployee.id] = nextScore;
  otherEmployee.relationshipScores[employee.id] = nextScore;
  employee.relationshipIds[otherEmployee.id] = nextKind;
  otherEmployee.relationshipIds[employee.id] = nextKind;
};

export const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    hireEmployee: (state, action: PayloadAction<{ candidateId: string; workstationId: string | null; day: number }>) => {
      const idx = state.candidates.findIndex((c) => c.id === action.payload.candidateId);
      if (idx !== -1) {
        const candidate = state.candidates[idx];
        candidate.workstationId = action.payload.workstationId;
        candidate.hiredAtDay = action.payload.day;
        state.employees.push(candidate);
        state.candidates.splice(idx, 1);
      }
    },
    fireEmployee: (
      state,
      action: PayloadAction<{
        employeeId: string;
        dismissalType: 'justa_causa' | 'sem_justa_causa';
        reason: string;
      }>
    ) => {
      const idx = state.employees.findIndex((e) => e.id === action.payload.employeeId);
      if (idx !== -1) {
        const emp = state.employees[idx];
        // Checa probabilidade de processo trabalhista
        const lawsuitRisk = action.payload.dismissalType === 'justa_causa'
          ? Math.max(0.3, (100 - emp.morale) / 100)
          : (100 - emp.morale) / 200;

        if (Math.random() < lawsuitRisk) {
          state.lawsuits.push({
            id: `lawsuit-${Date.now()}`,
            employeeId: emp.id,
            employeeName: emp.name,
            dismissalType: action.payload.dismissalType,
            reason: action.payload.reason,
            claimedAmount: emp.salary * (action.payload.dismissalType === 'justa_causa' ? 8 : 4),
            assignedLawyerId: null,
            status: 'pending',
          });
        }

        state.employees.splice(idx, 1);
      }
    },
    updateEmployeeStatus: (
      state,
      action: PayloadAction<{ employeeId: string; status: Employee['status']; thought?: string }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.status = action.payload.status;
        if (action.payload.thought) {
          emp.currentThought = action.payload.thought;
        }
      }
    },
    updateEmployeeMorale: (state, action: PayloadAction<{ employeeId: string; delta: number }>) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.morale = Math.max(0, Math.min(100, emp.morale + action.payload.delta));
      }
    },
    updateEmployeeRelationship: (
      state,
      action: PayloadAction<{
        employeeId: string;
        otherEmployeeId: string;
        scoreDelta?: number;
        relationshipKind?: RelationshipKind;
      }>
    ) => {
      const { employeeId, otherEmployeeId, scoreDelta, relationshipKind } = action.payload;
      if (employeeId === otherEmployeeId) return;

      const employee = state.employees.find((item) => item.id === employeeId);
      const otherEmployee = state.employees.find((item) => item.id === otherEmployeeId);
      if (!employee || !otherEmployee) return;

      updateRelationshipPair(employee, otherEmployee, scoreDelta, relationshipKind);
    },
    applySocialInteraction: (
      state,
      action: PayloadAction<EmployeeSocialDeltas & {
        employeeIds: [string, string];
        scoreDelta: number;
        thought: string;
      }>
    ) => {
      const [employeeId, otherEmployeeId] = action.payload.employeeIds;
      if (employeeId === otherEmployeeId) return;

      const employee = state.employees.find((item) => item.id === employeeId);
      const otherEmployee = state.employees.find((item) => item.id === otherEmployeeId);
      if (!employee || !otherEmployee) return;

      applyEmployeeSocialDeltas(employee, action.payload);
      applyEmployeeSocialDeltas(otherEmployee, action.payload);
      employee.currentThought = action.payload.thought;
      otherEmployee.currentThought = action.payload.thought;
      updateRelationshipPair(employee, otherEmployee, action.payload.scoreDelta);
    },
    applySocialEventEffects: (
      state,
      action: PayloadAction<EmployeeSocialDeltas & {
        actorEmployeeId: string;
        targetEmployeeId?: string;
        relationshipScoreDelta?: number;
        relationshipKind?: RelationshipKind;
        thought: string;
      }>
    ) => {
      const {
        actorEmployeeId,
        targetEmployeeId,
        relationshipScoreDelta,
        relationshipKind,
        thought,
      } = action.payload;
      const actor = state.employees.find((item) => item.id === actorEmployeeId);
      if (!actor || actorEmployeeId === targetEmployeeId) return;

      const target = targetEmployeeId === undefined
        ? undefined
        : state.employees.find((item) => item.id === targetEmployeeId);
      if (targetEmployeeId !== undefined && !target) return;

      applyEmployeeSocialDeltas(actor, action.payload);
      actor.currentThought = thought;

      if (target) {
        applyEmployeeSocialDeltas(target, action.payload);
        target.currentThought = thought;
        if (relationshipScoreDelta !== undefined || relationshipKind !== undefined) {
          updateRelationshipPair(
            actor,
            target,
            relationshipScoreDelta,
            relationshipKind,
          );
        }
      }
    },
    promoteEmployee: (state, action: PayloadAction<{ employeeId: string; newRole: Employee['role']; newSalary: number }>) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.role = action.payload.newRole;
        emp.salary = action.payload.newSalary;
        emp.morale = Math.min(100, emp.morale + 20);
        emp.currentThought = `Promovido a ${action.payload.newRole}! Muito motivado com o reconhecimento.`;
      }
    },
    assignLawyerToLawsuit: (state, action: PayloadAction<{ lawsuitId: string; lawyerId: string }>) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit) {
        lawsuit.assignedLawyerId = action.payload.lawyerId;
        lawsuit.status = 'hearing';
      }
    },
    resolveLawsuit: (
      state,
      action: PayloadAction<{
        lawsuitId: string;
        verdict: { indemnificationPaid: number; reinstated: boolean; judgeNotes: string };
      }>
    ) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit) {
        lawsuit.status = 'verdict_given';
        lawsuit.verdict = action.payload.verdict;
      }
    },
    refreshCandidates: (state, action: PayloadAction<Employee[]>) => {
      state.candidates = action.payload;
    },
    setInitialEmployees: (state, action: PayloadAction<Employee[]>) => {
      state.employees = action.payload;
    },
    resetEmployeesForPlanningPhase: (state) => {
      state.employees.forEach((emp) => {
        if ((emp.skills.loyalty > 80 || emp.skills.initiative > 75) && Math.random() < 0.35) {
          emp.status = 'coffee';
          emp.currentThought = 'Cheguei mais cedo hoje para tomar um café e adiantar a pauta.';
        } else {
          emp.status = 'not_arrived';
          emp.currentThought = 'A caminho da empresa...';
        }
      });
    },
    triggerEmployeeArrivals: (state) => {
      state.employees.forEach((emp) => {
        if (emp.status === 'not_arrived' || emp.status === 'arriving') {
          emp.status = 'working';
          emp.currentThought = 'Bati o ponto, liguei o PC e iniciei as atividades!';
        }
      });
    },
    setEmployeeDailyTask: (
      state,
      action: PayloadAction<{ employeeId: string; task: EmployeeDailyTask }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.dailyTask = action.payload.task;
        switch (action.payload.task) {
          case 'focus_productivity':
            emp.currentThought = 'Orientado a focar 100% na produção hoje!';
            emp.productivity = Math.min(100, emp.productivity + 15);
            break;
          case 'focus_sales':
            emp.currentThought = 'Diretriz do dia: prospectar e fechar vendas agressivamente!';
            break;
          case 'wellness_rest':
            emp.currentThought = 'O Presidente autorizou um período de descompressão na copa.';
            emp.status = 'coffee';
            emp.morale = Math.min(100, emp.morale + 15);
            emp.energy = Math.min(100, emp.energy + 20);
            break;
          case 'training':
            emp.currentThought = 'Estudando manuais operacionais e aperfeiçoando habilidades.';
            emp.skills.competence = Math.min(100, emp.skills.competence + 5);
            break;
          case 'cleaning':
            emp.currentThought = 'Ajudando na higienização e organização do escritório.';
            break;
          default:
            emp.currentThought = 'Executando as atividades normais de rotina.';
        }
      }
    },
    transferEmployeeDepartment: (
      state,
      action: PayloadAction<{ employeeId: string; department: DepartmentType }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.department = action.payload.department;
        emp.currentThought = `Transferido para o departamento de ${action.payload.department}. Me adaptando ao novo time.`;
      }
    },
    giveEmployeeFeedback: (
      state,
      action: PayloadAction<{ employeeId: string; type: 'praise' | 'reprimand' | 'coffee' }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        if (action.payload.type === 'praise') {
          emp.morale = Math.min(100, emp.morale + 15);
          emp.skills.loyalty = Math.min(100, emp.skills.loyalty + 5);
          emp.currentThought = 'Muito feliz com o elogio do Presidente sobre o meu trabalho!';
        } else if (action.payload.type === 'reprimand') {
          emp.morale = Math.max(0, emp.morale - 10);
          emp.skills.drama = Math.max(0, emp.skills.drama - 15);
          if (emp.status === 'slacking' || emp.status === 'gossiping') {
            emp.status = 'working';
          }
          emp.currentThought = 'O Presidente me chamou a atenção. Preciso focar e evitar distrações.';
        } else if (action.payload.type === 'coffee') {
          emp.morale = Math.min(100, emp.morale + 10);
          emp.energy = Math.min(100, emp.energy + 15);
          emp.status = 'coffee';
          emp.currentThought = 'Tomando um bom café pago pelo Presidente para recarregar!';
        }
      }
    },
    resetEmployeeState: () => {
      return initialState;
    },
    loadEmployeeState: (_state, action: PayloadAction<EmployeeState>) => {
      return {
        ...action.payload,
        employees: action.payload.employees.map((employee) => ({
          ...employee,
          relationshipScores: employee.relationshipScores ?? {},
        })),
      };
    },
  },
});

export const {
  hireEmployee,
  fireEmployee,
  updateEmployeeStatus,
  updateEmployeeMorale,
  updateEmployeeRelationship,
  applySocialInteraction,
  applySocialEventEffects,
  promoteEmployee,
  assignLawyerToLawsuit,
  resolveLawsuit,
  refreshCandidates,
  setInitialEmployees,
  resetEmployeesForPlanningPhase,
  triggerEmployeeArrivals,
  setEmployeeDailyTask,
  transferEmployeeDepartment,
  giveEmployeeFeedback,
  resetEmployeeState,
  loadEmployeeState,
} = employeeSlice.actions;

export default employeeSlice.reducer;
