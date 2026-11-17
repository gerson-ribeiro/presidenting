import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { applySocialInteraction } from '@/Core/Redux/slices/employeeSlice';
import { addNotification, triggerOfficeEvent } from '@/Core/Redux/slices/gameSlice';
import { OFFICE_SOCIAL_EVENTS_CATALOG } from '@/Shared/Constants/officeEventsCatalog';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';
import type { Employee, RelationshipKind } from '@/Shared/Types';

const SOCIAL_EFFECTS: Record<
  Exclude<RelationshipKind, 'neutro'>,
  {
    moraleDelta?: number;
    energyDelta?: number;
    productivityDelta?: number;
    dramaDelta?: number;
    scoreDelta: number;
    thought: string;
  }
> = {
  amigo: {
    moraleDelta: 2,
    energyDelta: 1,
    scoreDelta: 2,
    thought: 'Tomando um café e trocando boas ideias com um colega!',
  },
  rival: {
    moraleDelta: -3,
    dramaDelta: 2,
    scoreDelta: -2,
    thought: 'Clima tenso na copa com um desafeto...',
  },
  romance: {
    moraleDelta: 2,
    productivityDelta: -1,
    scoreDelta: 1,
    thought: 'Trocando olhares apaixonados perto da cafeteira.',
  },
};

const isSocialLoopBlocked = (state: RootState): boolean => {
  const { game } = state;
  return (
    game.speed === 0 ||
    game.dayPhase !== 'working' ||
    Boolean(game.activeUrgentAlert) ||
    Boolean(game.activeDialogue) ||
    Boolean(game.activeOfficeEvent)
  );
};

const selectFirstEligiblePair = (employees: Employee[]): [Employee, Employee] | null => {
  if (employees.length < 2) return null;
  const sorted = [...employees].sort((a, b) => a.id.localeCompare(b.id));
  return [sorted[0], sorted[1]];
};

export const processHourlySocial = (
  dispatch: AppDispatch,
  state: RootState,
  _random: () => number = Math.random
): void => {
  if (isSocialLoopBlocked(state)) return;

  const socializing = state.employee.employees.filter(
    (emp) => emp.status === 'coffee' || emp.status === 'gossiping'
  );
  const pair = selectFirstEligiblePair(socializing);
  if (!pair) return;

  const [actor, target] = pair;
  const kind: RelationshipKind = actor.relationshipIds?.[target.id] ?? 'neutro';
  if (kind === 'neutro') return;

  const effect = SOCIAL_EFFECTS[kind];
  dispatch(
    applySocialInteraction({
      employeeIds: [actor.id, target.id],
      moraleDelta: effect.moraleDelta,
      energyDelta: effect.energyDelta,
      productivityDelta: effect.productivityDelta,
      dramaDelta: effect.dramaDelta,
      scoreDelta: effect.scoreDelta,
      thought: effect.thought,
    })
  );
};

export const checkSocialEvents = (
  dispatch: AppDispatch,
  state: RootState,
  random: () => number = Math.random
): void => {
  if (isSocialLoopBlocked(state)) return;

  const { game, employee } = state;
  const currentDay = game.time.day;
  const currentHour = game.time.hour;

  // Máximo de 1 evento caótico/social por dia útil
  if (game.resolvedOfficeEventsHistory.some((h) => h.day === currentDay)) {
    return;
  }

  const activeEmployees = employee.employees.filter((emp) => emp.status !== 'absent');
  if (activeEmployees.length < 2) return;

  if (random() > 0.25) return;

  const socializing = activeEmployees.filter(
    (emp) => emp.status === 'coffee' || emp.status === 'gossiping'
  );
  const pair =
    selectFirstEligiblePair(socializing) ?? selectFirstEligiblePair(activeEmployees);
  if (!pair || OFFICE_SOCIAL_EVENTS_CATALOG.length === 0) return;

  const [actor, target] = pair;
  const recentIds = game.resolvedOfficeEventsHistory
    .filter((h) => currentDay - h.day < 4)
    .map((h) => h.eventId);

  const eligibleEvents = OFFICE_SOCIAL_EVENTS_CATALOG.filter(
    (evt) => !recentIds.includes(evt.id)
  );
  const pool = eligibleEvents.length > 0 ? eligibleEvents : OFFICE_SOCIAL_EVENTS_CATALOG;
  const template = pool[Math.floor(random() * pool.length) % pool.length];

  const relationshipKind: RelationshipKind =
    actor.relationshipIds?.[target.id] ?? 'neutro';

  dispatch(
    triggerOfficeEvent({
      ...template,
      situationDescription: `${actor.name} e ${target.name} estão no centro da situação: ${template.situationDescription}`,
      socialContext: {
        actorEmployeeId: actor.id,
        targetEmployeeId: target.id,
        relationshipKind,
      },
    })
  );
  soundEngine.play('panic_siren');
  dispatch(
    addNotification({
      time: { day: currentDay, hour: currentHour },
      title: `💬 ${template.title}`,
      message: `${actor.name} e ${target.name} protagonizaram um impasse social no escritório.`,
      type: 'warning',
    })
  );
};
