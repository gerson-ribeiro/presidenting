import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import { NewGameWizardTemplate } from '@/UI/Screens/NewGameWizard/templates';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
    },
  });

describe('Fluxos 2 a 7: New Game Wizard Completo', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  it('Fluxo 2 (Etapa 1): Customização do Presidente e bloqueio por nome vazio', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    expect(screen.getByText('1. Criar Presidente')).toBeInTheDocument();
    const nameInput = screen.getByPlaceholderText('Ex: Dr. Roberto Albuquerque');
    expect(nameInput).toHaveValue('Dr. Roberto Albuquerque');

    // Tenta avançar com nome em branco
    fireEvent.change(nameInput, { target: { value: '   ' } });
    const nextBtn = screen.getByText(/Próxima Etapa/i);
    fireEvent.click(nextBtn);

    expect(window.alert).toHaveBeenCalledWith('Por favor, informe o nome do Presidente.');
    expect(screen.getByText('1. Criar Presidente')).toBeInTheDocument();

    // Configura nome válido e customização
    fireEvent.change(nameInput, { target: { value: 'Dra. Luiza Valadares' } });
    const baldOption = screen.getByText('Calvo');
    fireEvent.click(baldOption);

    fireEvent.click(nextBtn);
    expect(screen.getByText(/2. Sede & Imóvel/i)).toBeInTheDocument();
  });

  it('Fluxo 3 (Etapa 2): Sede Corporativa & Razão Social', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Passo 1 -> Passo 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i));

    const companyInput = screen.getByPlaceholderText('Ex: Minha Empresa S/A');
    expect(companyInput).toHaveValue('Minha Empresa S/A');

    // Valida bloqueio com Razão Social vazia
    fireEvent.change(companyInput, { target: { value: '' } });
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(window.alert).toHaveBeenCalledWith('Por favor, informe a Razão Social da empresa.');

    // Seleciona Andar na Av. Paulista
    fireEvent.change(companyInput, { target: { value: 'Tech Paulista Holding' } });
    const paulistaCard = screen.getByText('Andar Corporativo na Av. Paulista');
    fireEvent.click(paulistaCard);

    // Avança para Etapa 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText(/3. Produtos & Canal/i)).toBeInTheDocument();
  });

  it('Fluxo 4 (Etapa 3): Catálogo & Canal de Vendas com obrigatoriedade de produto', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança até Etapa 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 1 -> 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 2 -> 3

    // Default: 2 produtos selecionados (Canecas e Mochila)
    const canecas = screen.getByText('Canecas Corporativas');
    const mochila = screen.getByText('Mochila Executiva Pixel');

    // Desmarca Canecas -> sobra apenas Mochila
    fireEvent.click(canecas);

    // Tenta desmarcar Mochila (último restante) -> deve continuar selecionada
    fireEvent.click(mochila);
    expect(screen.getByText('ATIVO NO CATÁLOGO')).toBeInTheDocument();

    // Seleciona Loja Física
    const physicalStoreCard = screen.getByText(/Loja Física & Showroom/i);
    fireEvent.click(physicalStoreCard);

    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText(/4. Mobília & PCs/i)).toBeInTheDocument();
  });

  it('Fluxo 5 (Etapa 4): Mobília & Dedução aritmética exata do Empréstimo', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança para Etapa 4
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    fireEvent.click(screen.getByText(/Próxima Etapa/i));

    // Default: 2 mesas compradas no Centro (caução R$ 2.500)
    // 2 mesas * R$ 800 = R$ 1.600
    // Saldo = 50.000 - 2.500 - 1.600 = R$ 45.900,00
    expect(screen.getByText('R$ 45.900,00')).toBeInTheDocument();

    // Incrementa para 3 mesas
    const plusBtn = screen.getByRole('button', { name: '+' });
    fireEvent.click(plusBtn);

    // 3 mesas * R$ 800 = R$ 2.400
    // Saldo = 50.000 - 2.500 - 2.400 = R$ 45.100,00
    expect(screen.getByText('R$ 45.100,00')).toBeInTheDocument();

    // Não deve permitir diminuir abaixo de 1 mesa
    const minusBtn = screen.getByRole('button', { name: '-' });
    fireEvent.click(minusBtn);
    fireEvent.click(minusBtn);
    expect(minusBtn).toBeDisabled();

    // Saldo com 1 mesa: 50.000 - 2.500 - 800 = R$ 46.700,00
    expect(screen.getByText('R$ 46.700,00')).toBeInTheDocument();
  });

  it('Fluxo 6 (Etapa 5): Regra Crítica CLT - Disparo de InsufficientDesksModal e bloqueio de contratação excedentária', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança até Etapa 4 com 2 mesas
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    fireEvent.click(screen.getByText(/Próxima Etapa/i));

    // Avança para Etapa 5 (Recrutamento)
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText(/5. Equipe CLT/i)).toBeInTheDocument();

    // Default: 2 mesas e 2 candidatos já selecionados (Roberto Silva e Juliana Costa)
    // Tenta selecionar um 3º candidato (Carlos Mendes)
    const thirdCandidate = screen.getByText('Carlos Mendes');
    fireEvent.click(thirdCandidate);

    // Deve abrir o modal de insuficiência de infraestrutura
    expect(screen.getByText('INFRAESTRUTURA INSUFICIENTE (CLT)')).toBeInTheDocument();
    expect(screen.getByText(/Capacidade de Mesas Esgotada!/i)).toBeInTheDocument();
    expect(screen.getByText(/2 mesa\(s\) comprada\(s\)/i)).toBeInTheDocument();
    expect(screen.getByText('EM PÂNICO')).toBeInTheDocument();

    // Fecha o modal
    const acknowledgeBtn = screen.getByText('Entendido, vou ajustar as mesas!');
    fireEvent.click(acknowledgeBtn);

    expect(screen.queryByText('INFRAESTRUTURA INSUFICIENTE (CLT)')).not.toBeInTheDocument();
  });

  it('Fluxo 7 (Etapa 6): Inauguração, transição para game_dashboard e setup do Redux', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Passo 1 -> 2 -> 3 -> 4 -> 5 -> 6
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByText(/Próxima Etapa/i));
    }

    expect(screen.getByText(/6. Inauguração/i)).toBeInTheDocument();
    expect(screen.getByText(/TUDO PRONTO PARA A INAUGURAÇÃO!/i)).toBeInTheDocument();

    const inaugurateBtn = screen.getByText(/🎉 CORTAR A FAIXA & INAUGURAR EMPRESA!/i);
    fireEvent.click(inaugurateBtn);

    const state = store.getState();
    expect(state.game.screenMode).toBe('game_dashboard');
    expect(state.game.dayPhase).toBe('planning');
    expect(state.game.time.day).toBe(2);
    expect(state.company.workstations.length).toBe(2);
    expect(state.company.workstations[0].assignedEmployeeId).not.toBeNull();
    expect(state.employee.employees.length).toBe(2);
    expect(state.finance.cash).toBe(45900); // 50000 - 2500 - 1600
  });
});
