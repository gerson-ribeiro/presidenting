import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  GameSpeed,
  GameTime,
  GameNotification,
  WorkshiftSettings,
  UrgentAlert,
  ActiveDialogue,
  GameScreenMode,
  DayCyclePhase,
  DayRecapData,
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
  notifications: GameNotification[];
  selectedEmployeeId: string | null;
  activeTab: 'office' | 'finance' | 'employees' | 'products' | 'legal';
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
  activeUrgentAlert: null,
  activeDialogue: null,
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
    setSpeed: (state, action: PayloadAction<GameSpeed>) => {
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
      hour += 1;
      if (hour > state.workshift.endHour) {
        // Encerramento natural do expediente
        hour = state.workshift.startHour;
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
        state.dayPhase = 'planning';
        state.speed = 0;
      }
      state.time = { hour, day, month, year, totalDays };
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
    resetGameState: () => {
      return initialState;
    },
    loadGameState: (_state, action: PayloadAction<GameState>) => {
      return action.payload;
    },
  },
});

export const {
  setScreenMode,
  setSpeed,
  setWorkshift,
  setUrgentAlert,
  setActiveDialogue,
  startDay,
  endDay,
  advanceToNextDay,
  tickHour,
  addNotification,
  markNotificationRead,
  setSelectedEmployeeId,
  setActiveTab,
  resetGameState,
  loadGameState,
} = gameSlice.actions;

export default gameSlice.reducer;
