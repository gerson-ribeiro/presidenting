import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BankLoan, FinancialRecord } from '@/Shared/Types';

export interface FinanceState {
  cash: number;
  bankLoan: BankLoan;
  monthlyRent: number;
  history: FinancialRecord[];
  todayRevenue: number;
  todayExpenses: number;
  monthRevenue: number;
  monthExpenses: number;
}

const initialLoan: BankLoan = {
  principal: 50000,
  interestRateMonthly: 0.035, // 3.5% ao mês
  monthlyInstallment: 2450.0,
  remainingInstallments: 36,
  totalDebtRemaining: 88200.0,
};

const initialState: FinanceState = {
  cash: 50000,
  bankLoan: initialLoan,
  monthlyRent: 3500.0,
  history: [
    {
      id: 'init-loan-entry',
      day: 1,
      month: 1,
      type: 'revenue',
      category: 'banco',
      amount: 50000,
      description: 'Liberação de Empréstimo Bancário Inicial (Dívida de 36x R$ 2.450)',
    },
  ],
  todayRevenue: 0,
  todayExpenses: 0,
  monthRevenue: 0,
  monthExpenses: 0,
};

export const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    addRevenue: (
      state,
      action: PayloadAction<{ amount: number; category: FinancialRecord['category']; description: string; day: number; month: number }>
    ) => {
      const { amount, category, description, day, month } = action.payload;
      state.cash += amount;
      state.todayRevenue += amount;
      state.monthRevenue += amount;
      state.history.unshift({
        id: `fin-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        day,
        month,
        type: 'revenue',
        category,
        amount,
        description,
      });
      if (state.history.length > 50) state.history.pop();
    },
    addExpense: (
      state,
      action: PayloadAction<{ amount: number; category: FinancialRecord['category']; description: string; day: number; month: number }>
    ) => {
      const { amount, category, description, day, month } = action.payload;
      state.cash -= amount;
      state.todayExpenses += amount;
      state.monthExpenses += amount;
      state.history.unshift({
        id: `fin-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        day,
        month,
        type: 'expense',
        category,
        amount,
        description,
      });
      if (state.history.length > 50) state.history.pop();
    },
    payLoanInstallment: (state, action: PayloadAction<{ day: number; month: number }>) => {
      if (state.bankLoan.remainingInstallments > 0) {
        const installment = state.bankLoan.monthlyInstallment;
        state.cash -= installment;
        state.bankLoan.remainingInstallments -= 1;
        state.bankLoan.totalDebtRemaining = Math.max(0, state.bankLoan.totalDebtRemaining - installment);
        state.monthExpenses += installment;
        state.history.unshift({
          id: `loan-${Date.now()}`,
          day: action.payload.day,
          month: action.payload.month,
          type: 'expense',
          category: 'banco',
          amount: installment,
          description: `Pagamento Parcela Empréstimo Bancário (${36 - state.bankLoan.remainingInstallments}/36)`,
        });
      }
    },
    payMonthlyRent: (state, action: PayloadAction<{ day: number; month: number }>) => {
      state.cash -= state.monthlyRent;
      state.monthExpenses += state.monthlyRent;
      state.history.unshift({
        id: `rent-${Date.now()}`,
        day: action.payload.day,
        month: action.payload.month,
        type: 'expense',
        category: 'aluguel',
        amount: state.monthlyRent,
        description: 'Pagamento Aluguel Mensal do Imóvel Corporativo',
      });
    },
    paySalaries: (
      state,
      action: PayloadAction<{ totalSalaries: number; employeeCount: number; day: number; month: number }>
    ) => {
      const { totalSalaries, employeeCount, day, month } = action.payload;
      state.cash -= totalSalaries;
      state.monthExpenses += totalSalaries;
      state.todayExpenses += totalSalaries;
      state.history.unshift({
        id: `salary-${Date.now()}`,
        day,
        month,
        type: 'expense',
        category: 'salarios',
        amount: totalSalaries,
        description: `Folha Salarial CLT com Encargos (${employeeCount} colaboradores)`,
      });
      if (state.history.length > 50) state.history.pop();
    },
    resetDailyCounters: (state) => {
      state.todayRevenue = 0;
      state.todayExpenses = 0;
    },
    resetMonthlyCounters: (state) => {
      state.monthRevenue = 0;
      state.monthExpenses = 0;
    },
    setInitialFinance: (
      state,
      action: PayloadAction<{
        startingCash: number;
        monthlyRent: number;
        initialDeposit: number;
        startingLoan?: number;
        monthlyInstallment?: number;
        totalDebt?: number;
        remainingInstallments?: number;
        interestRateMonthly?: number;
      }>
    ) => {
      const loanAmount = action.payload.startingLoan ?? 50000;
      const installment = action.payload.monthlyInstallment ?? 2450;
      const totalDebt = action.payload.totalDebt ?? installment * 36;
      const remainingInst = action.payload.remainingInstallments ?? 36;
      const interestRate = action.payload.interestRateMonthly ?? 0.035;

      state.bankLoan = {
        principal: loanAmount,
        interestRateMonthly: interestRate,
        monthlyInstallment: installment,
        remainingInstallments: remainingInst,
        totalDebtRemaining: totalDebt,
      };

      state.cash = action.payload.startingCash - action.payload.initialDeposit;
      state.monthlyRent = action.payload.monthlyRent;
      state.history = [
        {
          id: 'init-loan-entry',
          day: 1,
          month: 1,
          type: 'revenue',
          category: 'banco',
          amount: loanAmount,
          description: `Liberação de Empréstimo Bancário Inicial (${remainingInst}x R$ ${installment.toLocaleString('pt-BR')})`,
        },
        {
          id: 'init-deposit-entry',
          day: 1,
          month: 1,
          type: 'expense',
          category: 'aluguel',
          amount: action.payload.initialDeposit,
          description: 'Caução / Depósito Inicial da Sede Corporativa',
        },
      ];
      state.todayRevenue = 0;
      state.todayExpenses = action.payload.initialDeposit;
      state.monthRevenue = 0;
      state.monthExpenses = action.payload.initialDeposit;
    },
    setMonthlyRent: (state, action: PayloadAction<number>) => {
      state.monthlyRent = action.payload;
    },
    resetFinanceState: () => {
      return initialState;
    },
    loadFinanceState: (_state, action: PayloadAction<FinanceState>) => {
      return action.payload;
    },
  },
});

export const {
  addRevenue,
  addExpense,
  payLoanInstallment,
  payMonthlyRent,
  paySalaries,
  setMonthlyRent,
  resetDailyCounters,
  resetMonthlyCounters,
  setInitialFinance,
  resetFinanceState,
  loadFinanceState,
} = financeSlice.actions;

export default financeSlice.reducer;
