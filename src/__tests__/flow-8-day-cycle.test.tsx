import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { setScreenMode } from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer, { addRevenue, addExpense } from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer, { acceptCommercialInquiry } from '@/Core/Redux/slices/marketSlice';
import { CompanyScreenTemplate } from '@/UI/Screens/Company/templates';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
      market: marketReducer,
    },
  });

describe('Fluxo 8: Ciclo Diário de Expediente & Fechamento (DayRecapModal)', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    store.dispatch(setScreenMode('game_dashboard'));
  });

  it('deve iniciar em modo planning com tempo pausado', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    expect(screen.getByText('PLANEJAMENTO MATINAL')).toBeInTheDocument();
    expect(screen.getByText(/▶ INICIAR EXPEDIENTE/i)).toBeInTheDocument();
    expect(store.getState().game.speed).toBe(0);
    expect(store.getState().game.dayPhase).toBe('planning');
  });

  it('deve transitar para working e velocidade 1 ao clicar em Iniciar Expediente', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    const startBtn = screen.getByText(/▶ INICIAR EXPEDIENTE/i);
    fireEvent.click(startBtn);

    expect(screen.getByText('EXPEDIENTE EM OPERAÇÃO')).toBeInTheDocument();
    expect(screen.getByText(/⏹ Encerrar Expediente/i)).toBeInTheDocument();
    expect(store.getState().game.dayPhase).toBe('working');
    expect(store.getState().game.speed).toBe(1);
  });

  it('deve calcular receitas, despesas e lucro líquido no DayRecapModal ao encerrar expediente', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    // Inicia expediente
    fireEvent.click(screen.getByText(/▶ INICIAR EXPEDIENTE/i));

    // Simula transações no dia com flush de re-render via act
    act(() => {
      store.dispatch(
        addRevenue({
          amount: 3500,
          category: 'vendas',
          description: 'Venda de produtos online',
          day: 1,
          month: 1,
        })
      );
      store.dispatch(
        addExpense({
          amount: 1200,
          category: 'fornecedores',
          description: 'Custo de insumos',
          day: 1,
          month: 1,
        })
      );
    });

    // Encerra expediente
    const endBtn = screen.getByText(/⏹ Encerrar Expediente/i);
    fireEvent.click(endBtn);

    // Modal de fechamento deve abrir
    expect(screen.getByText('FECHAMENTO DO EXPEDIENTE - DIA 1')).toBeInTheDocument();
    expect(screen.getByText('LUCRO DIÁRIO')).toBeInTheDocument();
    expect(screen.getByText(/\+[BR]\$[\s\u00A0]*3\.500,00/)).toBeInTheDocument(); // Receita bruta
    expect(screen.getByText(/-[BR]\$[\s\u00A0]*1\.200,00/)).toBeInTheDocument(); // Custos do dia
    expect(screen.getByText(/\+[BR]\$[\s\u00A0]*2\.300,00/)).toBeInTheDocument(); // Resultado líquido
  });

  it('deve incluir no fechamento a versão atualizada das sondagens comerciais', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    const inquiry = store.getState().market.commercialInquiries[0];
    expect(inquiry.status).toBe('pending');

    fireEvent.click(screen.getByText(/▶ INICIAR EXPEDIENTE/i));

    act(() => {
      store.dispatch(acceptCommercialInquiry({ inquiryId: inquiry.id }));
    });

    expect(store.getState().market.commercialInquiries[0].status).toBe('accepted');

    fireEvent.click(screen.getByText(/⏹ Encerrar Expediente/i));

    expect(store.getState().game.recapData?.commercialInquiries?.[0].status).toBe('accepted');
  });

  it('deve indicar PREJUÍZO DIÁRIO quando as despesas superarem as receitas', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    fireEvent.click(screen.getByText(/▶ INICIAR EXPEDIENTE/i));

    act(() => {
      store.dispatch(
        addExpense({
          amount: 1500,
          category: 'equipamentos',
          description: 'Manutenção de máquinas',
          day: 1,
          month: 1,
        })
      );
    });

    fireEvent.click(screen.getByText(/⏹ Encerrar Expediente/i));

    expect(screen.getByText('PREJUÍZO DIÁRIO')).toBeInTheDocument();
    expect(screen.getAllByText(/-[BR]\$[\s\u00A0]*1\.500,00/).length).toBeGreaterThanOrEqual(1);
  });

  it('deve avançar o dia, resetar contadores e retornar para planning ao clicar em Avançar Dia', () => {
    render(
      <Provider store={store}>
        <CompanyScreenTemplate />
      </Provider>
    );

    fireEvent.click(screen.getByText(/▶ INICIAR EXPEDIENTE/i));
    fireEvent.click(screen.getByText(/⏹ Encerrar Expediente/i));

    const advanceBtn = screen.getByText(/☀️ Avançar para o Próximo Dia/i);
    fireEvent.click(advanceBtn);

    const state = store.getState();
    expect(state.game.time.day).toBe(2);
    expect(state.game.dayPhase).toBe('planning');
    expect(state.game.speed).toBe(0);
    expect(state.finance.todayRevenue).toBe(0);
    expect(state.finance.todayExpenses).toBe(0);
    expect(screen.queryByText(/FECHAMENTO DO EXPEDIENTE/i)).not.toBeInTheDocument();
  });
});
