import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { triggerOfficeEvent, addNotification } from '@/Core/Redux/slices/gameSlice';
import { OFFICE_CHAOTIC_EVENTS_CATALOG } from '@/Shared/Constants/officeEventsCatalog';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';

export const checkOfficeChaoticEvents = (dispatch: AppDispatch, state: RootState) => {
  const { game, employee } = state;

  // 1. Verificações de segurança e estado
  if (game.activeOfficeEvent || game.activeUrgentAlert || game.activeDialogue) return;
  if (game.dayPhase !== 'working') return;
  if (game.speed === 0) return;

  const currentHour = game.time.hour;
  const currentDay = game.time.day;

  // 2. Horários propícios para eventos caóticos (picos corporativos do dia: 11h, 14h, 16h)
  const validEventHours = [11, 14, 16];
  if (!validEventHours.includes(currentHour)) return;

  // 3. Limite de no máximo 1 evento caótico por dia útil
  const alreadyResolvedToday = game.resolvedOfficeEventsHistory.some((h) => h.day === currentDay);
  if (alreadyResolvedToday) return;

  // 4. Sorteio probabilístico calibrado (35% de chance de ocorrer na hora de checagem)
  const roll = Math.random() * 100;
  if (roll > 35) return;

  // 5. Filtragem de eventos elegíveis
  const employeeCount = employee?.employees?.length || 0;
  const recentEventIds = game.resolvedOfficeEventsHistory
    .filter((h) => currentDay - h.day < 4)
    .map((h) => h.eventId);

  const eligibleEvents = OFFICE_CHAOTIC_EVENTS_CATALOG.filter((evt) => {
    if (evt.minEmployeesRequired && employeeCount < evt.minEmployeesRequired) {
      return false;
    }
    if (evt.minDayRequired && currentDay < evt.minDayRequired) {
      return false;
    }
    return !recentEventIds.includes(evt.id);
  });

  const pool = eligibleEvents.length > 0 ? eligibleEvents : OFFICE_CHAOTIC_EVENTS_CATALOG;
  const chosenEvent = pool[Math.floor(Math.random() * pool.length)];

  if (chosenEvent) {
    // Dispara o evento: pausa automaticamente o relógio e abre o modal
    dispatch(triggerOfficeEvent(chosenEvent));
    soundEngine.play('panic_siren');
    dispatch(
      addNotification({
        time: { day: currentDay, hour: currentHour },
        title: `⚠️ ${chosenEvent.title}`,
        message: 'Um dilema corporativo acaba de ocorrer no escritório e exige sua tomada de decisão executiva!',
        type: 'warning',
      })
    );
  }
};
