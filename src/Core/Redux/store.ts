import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './slices/gameSlice';
import companyReducer from './slices/companySlice';
import financeReducer from './slices/financeSlice';
import employeeReducer from './slices/employeeSlice';

export const store = configureStore({
  reducer: {
    game: gameReducer,
    company: companyReducer,
    finance: financeReducer,
    employee: employeeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
