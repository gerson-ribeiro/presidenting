import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import { MainMenuTemplate } from '@/UI/Screens/MainMenu/templates';
import { GameStorage } from '@/GameEngine/GameStorage';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
    },
  });

describe('Fluxo 1: Menu Principal (MainMenu)', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    GameStorage.clear();
  });

  it('deve renderizar elementos essenciais do menu principal', () => {
    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    expect(screen.getByText('PRESIDENTING')).toBeInTheDocument();
    expect(screen.getByText(/Simulador Sandbox Corporativo Brasileiro CLT/i)).toBeInTheDocument();
    expect(screen.getByText(/Novo Jogo \(Criar Empresa\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Continuar Jogo Salvo/i)).toBeInTheDocument();
    expect(screen.getByText(/Manual do Presidente \(Regras\)/i)).toBeInTheDocument();
  });

  it('deve desabilitar botão Continuar Jogo se não houver savegame', () => {
    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const continueBtn = screen.getByText(/Continuar Jogo Salvo/i).closest('button');
    expect(continueBtn).toBeDisabled();
    expect(screen.queryByText(/Apagar dados do jogo salvo/i)).not.toBeInTheDocument();
  });

  it('deve habilitar botão Continuar Jogo e carregar estado se houver savegame', () => {
    GameStorage.save({
      game: {
        screenMode: 'game_dashboard',
        dayPhase: 'planning',
        time: { day: 5, month: 1, year: 1, hour: 8, totalDays: 5 },
        speed: 0,
        workshift: { startHour: 8, endHour: 18 },
        activeUrgentAlert: null,
        activeDialogue: null,
        notifications: [],
        selectedEmployeeId: null,
        activeTab: 'office',
        recapData: null,
      },
      company: {
        name: 'Saved Company S/A',
        level: 2,
        reputation: 60,
        workstations: [],
        products: [],
        departments: { Geral: true, Producao: true, Vendas: true, RH: false, Financeiro: false, Juridico: false },
        delegations: {},
      },
      finance: { cash: 42000, history: [], bankLoan: { totalDebtRemaining: 80000 } },
      employees: { employees: [], candidates: [], lawsuits: [] },
    });

    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const continueBtn = screen.getByText(/Continuar Jogo Salvo/i).closest('button');
    expect(continueBtn).not.toBeDisabled();

    fireEvent.click(continueBtn!);

    const state = store.getState();
    expect(state.game.screenMode).toBe('game_dashboard');
    expect(state.company.name).toBe('Saved Company S/A');
    expect(state.finance.cash).toBe(42000);
  });

  it('deve alternar para screenMode new_game_wizard ao clicar em Novo Jogo', () => {
    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const newGameBtn = screen.getByText(/Novo Jogo \(Criar Empresa\)/i);
    fireEvent.click(newGameBtn);

    expect(store.getState().game.screenMode).toBe('new_game_wizard');
  });

  it('deve abrir e fechar o modal Manual do Presidente com regras corporativas', () => {
    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const manualBtn = screen.getByText(/Manual do Presidente \(Regras\)/i);
    fireEvent.click(manualBtn);

    expect(screen.getByText('MANUAL OFICIAL DO PRESIDENTE - DIRETRIZES CORPORATIVAS')).toBeInTheDocument();
    expect(screen.getByText(/CICLO DE EXPEDIENTE/i)).toBeInTheDocument();
    expect(screen.getByText(/DÍVIDA BANCÁRIA/i)).toBeInTheDocument();
    expect(screen.getByText(/REGRAS CLT & JUSTIÇA/i)).toBeInTheDocument();

    const closeBtn = screen.getByText('Entendido, Senhor Presidente!');
    fireEvent.click(closeBtn);

    expect(screen.queryByText('MANUAL OFICIAL DO PRESIDENTE - DIRETRIZES CORPORATIVAS')).not.toBeInTheDocument();
  });

  it('deve apagar o savegame após confirmação do usuário', () => {
    GameStorage.save({ game: {}, company: {}, finance: {}, employees: {} });
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const deleteBtn = screen.getByText(/Apagar dados do jogo salvo/i);
    fireEvent.click(deleteBtn);

    expect(window.confirm).toHaveBeenCalled();
    expect(GameStorage.hasSave()).toBe(false);
  });

  it('não deve apagar o savegame se o usuário cancelar o confirm', () => {
    GameStorage.save({ game: {}, company: {}, finance: {}, employees: {} });
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <Provider store={store}>
        <MainMenuTemplate />
      </Provider>
    );

    const deleteBtn = screen.getByText(/Apagar dados do jogo salvo/i);
    fireEvent.click(deleteBtn);

    expect(GameStorage.hasSave()).toBe(true);
  });
});
