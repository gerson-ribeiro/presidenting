import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  DepartmentType,
  Employee,
  EmployeeDailyTask,
  EmployeeDelegatedRole,
  Lawsuit,
  LawsuitClaimCategory,
  RelationshipKind,
} from '@/Shared/Types';
import { CANDIDATE_TALENT_POOL } from '@/Shared/Constants/candidatePool';
import { endDay } from '@/Core/Redux/slices/gameSlice';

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
    experienceLevel: 'junior',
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
    experienceLevel: 'junior',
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

const initialCandidates: Employee[] = [...CANDIDATE_TALENT_POOL];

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

export const ensureEmployeeRelationshipMaps = (employees: Employee[]): Employee[] => {
  const ids = employees.map((emp) => emp.id);
  return employees.map((emp) => {
    const nextIds: Record<string, RelationshipKind> = {};
    const nextScores: Record<string, number> = {};

    for (const otherId of ids) {
      if (otherId === emp.id) continue;
      nextIds[otherId] = emp.relationshipIds?.[otherId] ?? 'neutro';
      nextScores[otherId] = emp.relationshipScores?.[otherId] ?? 0;
    }

    return {
      ...emp,
      relationshipIds: nextIds,
      relationshipScores: nextScores,
    };
  });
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
  employee.relationshipIds ??= {};
  otherEmployee.relationshipIds ??= {};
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
        state.employees = ensureEmployeeRelationshipMaps(state.employees);
      }
    },
    fireEmployee: (
      state,
      action: PayloadAction<{
        employeeId: string;
        dismissalType: 'justa_causa' | 'sem_justa_causa';
        reason: string;
        day?: number;
        forceLawsuit?: boolean;
        claimCategory?: LawsuitClaimCategory;
      }>
    ) => {
      const idx = state.employees.findIndex((e) => e.id === action.payload.employeeId);
      if (idx !== -1) {
        const emp = state.employees[idx];
        const isJustaCausa = action.payload.dismissalType === 'justa_causa';
        const lawsuitRisk = action.payload.forceLawsuit
          ? 1
          : isJustaCausa
          ? Math.max(0.35, (100 - emp.morale) / 100)
          : (100 - emp.morale) / 200;

        if (Math.random() < lawsuitRisk || action.payload.forceLawsuit) {
          let claimCategory: LawsuitClaimCategory = action.payload.claimCategory || 'horas_extras';
          if (!action.payload.claimCategory) {
            if (isJustaCausa) {
              claimCategory = 'reversao_justa_causa';
            } else if (emp.morale < 35) {
              claimCategory = 'assedio_moral';
            } else if (emp.skills?.drama && emp.skills.drama > 55) {
              claimCategory = 'desvio_funcao';
            }
          }

          const multiplier = isJustaCausa ? 8 : (emp.morale < 35 ? 6 : 4);

          state.lawsuits.push({
            id: `lawsuit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            employeeId: emp.id,
            employeeName: emp.name,
            dismissalType: action.payload.dismissalType,
            claimCategory,
            reason: action.payload.reason,
            claimedAmount: Math.round(emp.salary * multiplier),
            assignedLawyerId: null,
            status: 'pending',
            filedAtDay: action.payload.day ?? 1,
            exEmployeeSnapshot: {
              id: emp.id,
              name: emp.name,
              avatarSeed: emp.avatarSeed,
              salary: emp.salary,
              role: emp.role,
              department: emp.department,
              experienceLevel: emp.experienceLevel,
              skills: { ...emp.skills },
            },
          });
        }

        state.employees.splice(idx, 1);
      }
    },
    triggerIndirectTerminationLawsuit: (
      state,
      action: PayloadAction<{
        employeeId: string;
        reason: string;
        day: number;
      }>
    ) => {
      const idx = state.employees.findIndex((e) => e.id === action.payload.employeeId);
      if (idx !== -1) {
        const emp = state.employees[idx];
        state.lawsuits.push({
          id: `lawsuit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          employeeId: emp.id,
          employeeName: emp.name,
          dismissalType: 'pedido_demissao',
          claimCategory: 'rescisao_indireta',
          reason: action.payload.reason || 'Rescisão Indireta por Ambiente Tóxico e Sobrecarga Emocional (Burnout)',
          claimedAmount: Math.round(emp.salary * 8),
          assignedLawyerId: null,
          status: 'pending',
          filedAtDay: action.payload.day,
          exEmployeeSnapshot: {
            id: emp.id,
            name: emp.name,
            avatarSeed: emp.avatarSeed,
            salary: emp.salary,
            role: emp.role,
            department: emp.department,
            experienceLevel: emp.experienceLevel,
            skills: { ...emp.skills },
          },
        });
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
    applyTeamWideEffects: (
      state,
      action: PayloadAction<{
        moraleDelta?: number;
        energyDelta?: number;
        productivityDelta?: number;
        dramaDelta?: number;
      }>
    ) => {
      const { moraleDelta, energyDelta, productivityDelta, dramaDelta } = action.payload;
      state.employees.forEach((emp) => {
        if (moraleDelta !== undefined) {
          emp.morale = Math.max(0, Math.min(100, emp.morale + moraleDelta));
        }
        if (energyDelta !== undefined) {
          emp.energy = Math.max(0, Math.min(100, emp.energy + energyDelta));
        }
        if (productivityDelta !== undefined) {
          emp.productivity = Math.max(0, Math.min(100, emp.productivity + productivityDelta));
        }
        if (dramaDelta !== undefined && emp.skills) {
          emp.skills.drama = Math.max(0, Math.min(100, emp.skills.drama + dramaDelta));
        }
      });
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
    assignLawyerToLawsuit: (
      state,
      action: PayloadAction<{
        lawsuitId: string;
        lawyerId: string;
        lawyerType?: 'internal' | 'external' | 'president';
        lawyerCost?: number;
      }>
    ) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit) {
        lawsuit.assignedLawyerId = action.payload.lawyerId;
        lawsuit.lawyerType = action.payload.lawyerType ?? (action.payload.lawyerId === 'external' ? 'external' : 'internal');
        lawsuit.lawyerCost = action.payload.lawyerCost ?? (action.payload.lawyerId === 'external' ? 1200 : 0);
        lawsuit.status = 'hearing';
      }
    },
    settleLawsuit: (
      state,
      action: PayloadAction<{
        lawsuitId: string;
        agreedAmount: number;
        notes?: string;
      }>
    ) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit) {
        lawsuit.status = 'settled';
        lawsuit.verdict = {
          indemnificationPaid: action.payload.agreedAmount,
          reinstated: false,
          judgeNotes: action.payload.notes || 'Acordo homologado perante o juiz togado com quitação recíproca das verbas.',
          verdictType: 'procedente_parcial',
        };
      }
    },
    resolveLawsuit: (
      state,
      action: PayloadAction<{
        lawsuitId: string;
        verdict: {
          indemnificationPaid: number;
          reinstated: boolean;
          judgeNotes: string;
          verdictType?: 'improcedente' | 'procedente_parcial' | 'procedente_total';
        };
      }>
    ) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit) {
        lawsuit.status = 'verdict_given';
        lawsuit.verdict = action.payload.verdict;
      }
    },
    reinstateEmployee: (
      state,
      action: PayloadAction<{ lawsuitId: string }>
    ) => {
      const lawsuit = state.lawsuits.find((l) => l.id === action.payload.lawsuitId);
      if (lawsuit && lawsuit.exEmployeeSnapshot) {
        const snap = lawsuit.exEmployeeSnapshot;
        if (!state.employees.some((e) => e.id === snap.id)) {
          state.employees.push({
            id: snap.id,
            name: snap.name,
            avatarSeed: snap.avatarSeed,
            role: snap.role,
            department: snap.department,
            experienceLevel: snap.experienceLevel,
            salary: snap.salary,
            contractType: 'CLT',
            needsWorkstation: true,
            workstationId: null, // Volta sem mesa alocada; o jogador precisa providenciar!
            morale: 45,
            energy: 85,
            productivity: 70,
            skills: { ...snap.skills },
            status: 'working',
            currentThought: 'Reintegrado(a) por ordem expressa da Justiça do Trabalho! O patrão vai ter que me aturar.',
            hiredAtDay: lawsuit.filedAtDay ?? 1,
            relationshipIds: {},
            relationshipScores: {},
          });
        }
      }
    },
    refreshCandidates: (state, action: PayloadAction<Employee[]>) => {
      state.candidates = action.payload;
    },
    replenishCandidates: (state) => {
      const hiredIds = new Set(state.employees.map((e) => e.id));
      const currentCandIds = new Set(state.candidates.map((c) => c.id));
      const missing = CANDIDATE_TALENT_POOL.filter((c) => !hiredIds.has(c.id) && !currentCandIds.has(c.id));
      if (missing.length > 0) {
        state.candidates.push(...missing);
      } else {
        const FIRST_NAMES = ['Juliana', 'Marcos', 'Fernanda', 'Rodrigo', 'Beatriz', 'Diego', 'Camila', 'Vinícius', 'Larissa', 'Thiago', 'Aline', 'Felipe'];
        const LAST_NAMES = ['Nogueira', 'Albuquerque', 'Macedo', 'Guimarães', 'Vasconcelos', 'Fontes', 'Teixeira', 'Cardoso', 'Barros', 'Ribeiro'];
        const DEPTS: DepartmentType[] = ['Producao', 'Vendas', 'RH', 'Financeiro', 'TI', 'Juridico'];
        const ROLES: Employee['role'][] = ['auxiliar', 'assistente', 'analista'];
        const THOUGHTS = [
          'Buscando estabilidade e novos desafios corporativos.',
          'Pronto para bater metas e agregar valor à firma.',
          'Experiência prévia em operações e rotinas administrativas.',
          'Pontual, dedicado e com foco em resultados.',
          'Interesse em plano de carreira e aprendizado contínuo.'
        ];

        for (let i = 0; i < 4; i++) {
          const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
          const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
          const dept = DEPTS[Math.floor(Math.random() * DEPTS.length)];
          const role = ROLES[Math.floor(Math.random() * ROLES.length)];
          const salaryBase = role === 'auxiliar' ? 1900 : role === 'assistente' ? 2600 : 3800;
          const salary = salaryBase + Math.floor(Math.random() * 8) * 50;

          const newCandidate: Employee = {
            id: `cand-gen-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
            name: `${fn} ${ln}`,
            avatarSeed: Math.floor(Math.random() * 900) + 100,
            role,
            department: dept,
            experienceLevel: role === 'auxiliar' ? 'junior' : role === 'assistente' ? 'pleno' : 'senior',
            salary,
            contractType: 'CLT',
            needsWorkstation: true,
            workstationId: null,
            morale: Math.floor(Math.random() * 20) + 75,
            energy: Math.floor(Math.random() * 20) + 80,
            productivity: Math.floor(Math.random() * 25) + 65,
            skills: {
              competence: Math.floor(Math.random() * 30) + 60,
              loyalty: Math.floor(Math.random() * 30) + 60,
              drama: Math.floor(Math.random() * 35) + 10,
              initiative: Math.floor(Math.random() * 40) + 40,
            },
            status: 'working',
            currentThought: THOUGHTS[Math.floor(Math.random() * THOUGHTS.length)],
            hiredAtDay: 0,
            relationshipIds: {},
          };
          state.candidates.push(newCandidate);
        }
      }
    },
    setInitialEmployees: (state, action: PayloadAction<Employee[]>) => {
      state.employees = ensureEmployeeRelationshipMaps(action.payload);
    },
    resetEmployeesForPlanningPhase: (state) => {
      state.employees.forEach((emp) => {
        emp.status = 'not_arrived';
        emp.currentThought = 'A caminho da empresa...';
      });
    },
    clearEmployeesAtEndOfDay: (state) => {
      state.employees.forEach((emp) => {
        emp.status = 'not_arrived';
        emp.currentThought = 'Expediente encerrado. Até amanhã!';
      });
    },
    updateEmployeeStats: (
      state,
      action: PayloadAction<{
        employeeId: string;
        moraleDelta?: number;
        productivityDelta?: number;
        loyaltyDelta?: number;
        dramaDelta?: number;
        competenceDelta?: number;
      }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        if (action.payload.moraleDelta !== undefined) {
          emp.morale = Math.max(0, Math.min(100, emp.morale + action.payload.moraleDelta));
        }
        if (action.payload.productivityDelta !== undefined) {
          emp.productivity = Math.max(0, Math.min(100, emp.productivity + action.payload.productivityDelta));
        }
        if (action.payload.loyaltyDelta !== undefined) {
          emp.skills.loyalty = Math.max(0, Math.min(100, emp.skills.loyalty + action.payload.loyaltyDelta));
        }
        if (action.payload.dramaDelta !== undefined) {
          emp.skills.drama = Math.max(0, Math.min(100, emp.skills.drama + action.payload.dramaDelta));
        }
        if (action.payload.competenceDelta !== undefined) {
          emp.skills.competence = Math.max(0, Math.min(100, emp.skills.competence + action.payload.competenceDelta));
        }
      }
    },
    triggerEmployeeArrivals: (state) => {
      state.employees.forEach((emp) => {
        if (emp.status === 'not_arrived' || emp.status === 'arriving') {
          const isDemotivated = emp.isPunishedTransfer || emp.morale < 25;
          const roll = Math.random();

          if (isDemotivated && roll < 0.25) {
            // Falta com atestado médico
            emp.status = 'absent';
            emp.absentDaysCount = (emp.absentDaysCount ?? 0) + 1;
            emp.currentThought = 'Mandei atestado médico hoje. Sem condições psicológicas de pisar naquela empresa.';
          } else if (isDemotivated && roll < 0.60) {
            // Atraso expressivo
            emp.status = 'late';
            emp.currentThought = 'Chegando com mais de 1 hora de atraso... Perdi a vontade de pontualidade nesse setor.';
          } else {
            emp.status = 'working';
            emp.currentThought = 'Bati o ponto, liguei o PC e iniciei as atividades!';
          }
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
      action: PayloadAction<{ employeeId: string; department: DepartmentType; isCynicalPunishment?: boolean }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.department = action.payload.department;
        if (action.payload.isCynicalPunishment) {
          emp.isPunishedTransfer = true;
          emp.morale = Math.max(0, emp.morale - 35);
          emp.productivity = Math.max(0, emp.productivity - 25);
          if (emp.skills) {
            emp.skills.drama = Math.min(100, emp.skills.drama + 30);
          }
          emp.currentThought = '"Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!" - Fui humilhado(a) e transferido(a) de castigo!';
        } else {
          emp.currentThought = `Transferido para o departamento de ${action.payload.department}. Me adaptando ao novo time.`;
        }
      }
    },
    giveEmployeeFeedback: (
      state,
      action: PayloadAction<{
        employeeId: string;
        type: 'praise' | 'reprimand' | 'coffee';
        hasBroncaSemCulpa?: boolean;
        hasCafeTurbinado?: boolean;
      }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        if (action.payload.type === 'praise') {
          emp.morale = Math.min(100, emp.morale + 15);
          emp.skills.loyalty = Math.min(100, emp.skills.loyalty + 5);
          emp.currentThought = 'Muito feliz com o elogio do Presidente sobre o meu trabalho!';
        } else if (action.payload.type === 'reprimand') {
          if (action.payload.hasBroncaSemCulpa) {
            // Habilidade Desbloqueada: Xingar / dar bronca sem reduzir moral!
            emp.skills.drama = Math.max(0, emp.skills.drama - 20);
            emp.productivity = Math.min(100, emp.productivity + 10);
            if (emp.status === 'slacking' || emp.status === 'gossiping') {
              emp.status = 'working';
            }
            emp.currentThought = 'O Presidente me deu uma bronca pedagógica certeira! Sem mimimi, foco total nas entregas.';
          } else {
            emp.morale = Math.max(0, emp.morale - 10);
            emp.skills.drama = Math.max(0, emp.skills.drama - 15);
            if (emp.status === 'slacking' || emp.status === 'gossiping') {
              emp.status = 'working';
            }
            emp.currentThought = 'O Presidente me chamou a atenção. Preciso focar e evitar distrações.';
          }
        } else if (action.payload.type === 'coffee') {
          const energyBoost = action.payload.hasCafeTurbinado ? 25 : 15;
          emp.morale = Math.min(100, emp.morale + 10);
          emp.energy = Math.min(100, emp.energy + energyBoost);
          emp.status = 'coffee';
          emp.currentThought = action.payload.hasCafeTurbinado
            ? 'Esse espresso sagrado do Presidente me deu energia pura para produzir!'
            : 'Tomando um bom café pago pelo Presidente para recarregar!';
        }
      }
    },
    setEmployeeDelegatedRole: (
      state,
      action: PayloadAction<{ employeeId: string; role: EmployeeDelegatedRole }>
    ) => {
      if (action.payload.role !== 'none') {
        state.employees.forEach((e) => {
          if (e.delegatedRole === action.payload.role && e.id !== action.payload.employeeId) {
            e.delegatedRole = 'none';
          }
        });
      }
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.delegatedRole = action.payload.role;
        const roleTitles: Record<EmployeeDelegatedRole, string> = {
          none: 'sem atribuição especial',
          purchasing_manager: 'Gestor de Compras & Suprimentos',
          production_supervisor: 'Supervisor de Produção',
          pricing_manager: 'Gestor de Preços e Margem',
          treasury_manager: 'Tesoureiro e Contas a Pagar',
          legal_counsel: 'Assessor Jurídico e Compliance',
          market_trader: 'Operador de Ações e Bolsa',
          it_technician: 'Técnico de Suporte de TI',
        };
        emp.currentThought = action.payload.role === 'none'
          ? 'Retornando às atividades normais de setor.'
          : `Assumindo a delegação presidencial de ${roleTitles[action.payload.role]}!`;
      }
    },
    resetEmployeeState: () => {
      return initialState;
    },
    setEmployeeWorkstation: (
      state,
      action: PayloadAction<{ employeeId: string; workstationId: string | null }>
    ) => {
      const emp = state.employees.find((e) => e.id === action.payload.employeeId);
      if (emp) {
        emp.workstationId = action.payload.workstationId;
      }
    },
    loadEmployeeState: (_state, action: PayloadAction<EmployeeState>) => {
      return {
        ...action.payload,
        employees: action.payload.employees.map((employee) => {
          const nextIds = { ...(employee.relationshipIds ?? {}) };
          const nextScores = { ...(employee.relationshipScores ?? {}) };
          delete nextIds[employee.id];
          delete nextScores[employee.id];
          return {
            ...employee,
            relationshipIds: nextIds,
            relationshipScores: nextScores,
          };
        }),
      };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(endDay, (state) => {
      state.employees.forEach((emp) => {
        emp.status = 'not_arrived';
        emp.currentThought = 'Expediente encerrado. Até amanhã!';
      });
    });
  },
});

export const {
  hireEmployee,
  fireEmployee,
  updateEmployeeStatus,
  updateEmployeeMorale,
  applyTeamWideEffects,
  updateEmployeeRelationship,
  applySocialInteraction,
  applySocialEventEffects,
  updateEmployeeStats,
  promoteEmployee,
  assignLawyerToLawsuit,
  settleLawsuit,
  resolveLawsuit,
  reinstateEmployee,
  triggerIndirectTerminationLawsuit,
  refreshCandidates,
  replenishCandidates,
  setInitialEmployees,
  resetEmployeesForPlanningPhase,
  clearEmployeesAtEndOfDay,
  triggerEmployeeArrivals,
  setEmployeeDailyTask,
  setEmployeeDelegatedRole,
  transferEmployeeDepartment,
  giveEmployeeFeedback,
  resetEmployeeState,
  loadEmployeeState,
  setEmployeeWorkstation,
} = employeeSlice.actions;

export default employeeSlice.reducer;
