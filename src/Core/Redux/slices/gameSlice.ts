import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  GameSpeed,
  GameScreenMode,
  DayCyclePhase,
  DayRecapData,
  GameTime,
  WorkshiftSettings,
  UrgentAlert,
  ActiveDialogue,
  GameNotification,
  NavigationTab,
  GameDifficulty,
  OfficeEvent,
  CourtHearingState,
} from '@/Shared/Types';

export interface GameState {
  screenMode: GameScreenMode;
  dayPhase: DayCyclePhase;
  recapData: DayRecapData | null;
  speed: GameSpeed;
  time: GameTime;
  workshift: WorkshiftSettings;
  activeUrgentAlert: UrgentAlert | null;
  activeDialogue: ActiveDialogue | null;
  activeOfficeEvent: OfficeEvent | null;
  activeCourtHearing: CourtHearingState | null;
  resolvedOfficeEventsHistory: { eventId: string; choiceId: string; day: number; hour: number }[];
  notifications: GameNotification[];
  selectedEmployeeId: string | null;
  activeTab: NavigationTab;
  difficulty: GameDifficulty;
  taxRate: number;
}

const initialState: GameState = {
  screenMode: 'main_menu',
  dayPhase: 'planning',
  recapData: null,
  speed: 0, // Inicia pausado no modo planejamento
  time: {
    hour: 8,
    day: 1,
    month: 1,
    year: 1,
    totalDays: 1,
  },
  workshift: {
    startHour: 8,
    endHour: 18,
  },
  difficulty: 'normal',
  taxRate: 0.06,
  activeUrgentAlert: null,
  activeDialogue: null,
  activeOfficeEvent: null,
  activeCourtHearing: null,
  resolvedOfficeEventsHistory: [],
  notifications: [
    {
      id: 'welcome-notif',
      time: { day: 1, hour: 8 },
      title: 'Bem-vindo ao cargo de Presidente!',
      message: 'Você abriu sua empresa com um empréstimo de R$ 50.000. Cumpra os prazos, cuide do fluxo de caixa e lidere sua equipe.',
      type: 'success',
      read: false,
    },
  ],
  selectedEmployeeId: null,
  activeTab: 'office',
};

export const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setScreenMode: (state, action: PayloadAction<GameScreenMode>) => {
      state.screenMode = action.payload;
    },
    setGameDifficulty: (
      state,
      action: PayloadAction<{ difficulty: GameDifficulty; taxRate: number }>
    ) => {
      state.difficulty = action.payload.difficulty;
      state.taxRate = action.payload.taxRate;
    },
    setSpeed: (state, action: PayloadAction<GameSpeed>) => {
      if (action.payload > 0 && state.time.hour >= state.workshift.endHour && state.dayPhase === 'working') {
        state.speed = 0;
        return;
      }
      state.speed = action.payload;
    },
    setWorkshift: (state, action: PayloadAction<WorkshiftSettings>) => {
      state.workshift = action.payload;
    },
    setUrgentAlert: (state, action: PayloadAction<UrgentAlert | null>) => {
      state.activeUrgentAlert = action.payload;
    },
    setActiveDialogue: (state, action: PayloadAction<ActiveDialogue | null>) => {
      state.activeDialogue = action.payload;
    },
    triggerOfficeEvent: (state, action: PayloadAction<OfficeEvent>) => {
      state.activeOfficeEvent = action.payload;
      state.speed = 0; // Pausa automaticamente o expediente para decisão
    },
    dismissOfficeEvent: (state, action: PayloadAction<{ eventId: string; choiceId: string }>) => {
      state.resolvedOfficeEventsHistory.push({
        eventId: action.payload.eventId,
        choiceId: action.payload.choiceId,
        day: state.time.day,
        hour: state.time.hour,
      });
      state.activeOfficeEvent = null;
    },
    startDay: (state) => {
      state.dayPhase = 'working';
      state.speed = 1;
      state.recapData = null;
    },
    endDay: (state, action: PayloadAction<DayRecapData>) => {
      state.dayPhase = 'recap';
      state.speed = 0;
      state.recapData = action.payload;
    },
    updateRecapInquiryStatus: (
      state,
      action: PayloadAction<{ inquiryId: string; status: 'accepted' | 'rejected' }>
    ) => {
      if (state.recapData?.commercialInquiries) {
        const inq = state.recapData.commercialInquiries.find(
          (i) => i.id === action.payload.inquiryId
        );
        if (inq) inq.status = action.payload.status;
      }
    },
    advanceToNextDay: (state) => {
      let { day, month, year, totalDays } = state.time;
      day += 1;
      totalDays += 1;
      if (day > 30) {
        day = 1;
        month += 1;
        if (month > 12) {
          month = 1;
          year += 1;
        }
      }
      state.time = {
        hour: state.workshift.startHour,
        day,
        month,
        year,
        totalDays,
      };
      state.dayPhase = 'planning';
      state.speed = 0;
      state.recapData = null;
    },
    tickHour: (state) => {
      let { hour, day, month, year, totalDays } = state.time;
      if (hour >= state.workshift.endHour) {
        state.time.hour = state.workshift.endHour;
        state.speed = 0;
        return;
      }
      hour += 1;
      if (hour >= state.workshift.endHour) {
        hour = state.workshift.endHour;
        state.speed = 0;
      }
      state.time = { hour, day, month, year, totalDays };
    },
    dailyPayrollTick: (_state) => {
      // Evento de tick de folha diária às 18:00
    },
    addNotification: (state, action: PayloadAction<Omit<GameNotification, 'id' | 'read'>>) => {
      state.notifications.unshift({
        ...action.payload,
        id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        read: false,
      });
      if (state.notifications.length > 30) {
        state.notifications.pop();
      }
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const notif = state.notifications.find((n) => n.id === action.payload);
      if (notif) notif.read = true;
    },
    setSelectedEmployeeId: (state, action: PayloadAction<string | null>) => {
      state.selectedEmployeeId = action.payload;
    },
    setActiveTab: (state, action: PayloadAction<GameState['activeTab']>) => {
      state.activeTab = action.payload;
    },
    startCourtHearing: (state, action: PayloadAction<CourtHearingState>) => {
      state.activeCourtHearing = action.payload;
      state.speed = 0; // Pausa o expediente durante a audiência judicial
    },
    updateCourtHearingState: (state, action: PayloadAction<Partial<CourtHearingState>>) => {
      if (state.activeCourtHearing) {
        Object.assign(state.activeCourtHearing, action.payload);
      }
    },
    closeCourtHearing: (state) => {
      state.activeCourtHearing = null;
    },
    resetGameState: () => {
      return initialState;
    },
    loadGameState: (_state, action: PayloadAction<GameState>) => {
      return {
        ...initialState,
        ...action.payload,
      };
    },
  },
});

export const {
  setScreenMode,
  setGameDifficulty,
  setSpeed,
  setWorkshift,
  setUrgentAlert,
  setActiveDialogue,
  triggerOfficeEvent,
  dismissOfficeEvent,
  startCourtHearing,
  updateCourtHearingState,
  closeCourtHearing,
  startDay,
  endDay,
  updateRecapInquiryStatus,
  advanceToNextDay,
  tickHour,
  dailyPayrollTick,
  addNotification,
  markNotificationRead,
  setSelectedEmployeeId,
  setActiveTab,
  resetGameState,
  loadGameState,
} = gameSlice.actions;

export default gameSlice.reducer;
