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

describe('Fluxos 2 a 7: New Game Wizard Completo (7 Etapas)', () => {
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

    expect(screen.getByText('Criar Presidente')).toBeInTheDocument();
    const nameInput = screen.getByPlaceholderText('Ex: Dr. Roberto Albuquerque');
    expect(nameInput).toHaveValue('Dr. Roberto Albuquerque');

    // Tenta avançar com nome em branco
    fireEvent.change(nameInput, { target: { value: '   ' } });
    const nextBtn = screen.getByText(/Próxima Etapa/i);
    fireEvent.click(nextBtn);

    expect(window.alert).toHaveBeenCalledWith('Por favor, informe o nome do Presidente.');
    expect(screen.getByText('Criar Presidente')).toBeInTheDocument();

    // Configura nome válido e customização
    fireEvent.change(nameInput, { target: { value: 'Dra. Luiza Valadares' } });
    const baldOption = screen.getByText('Calvo');
    fireEvent.click(baldOption);

    fireEvent.click(nextBtn);
    expect(screen.getByText('Dificuldade')).toBeInTheDocument();
  });

  it('Fluxo 2.1: Reatividade do Retrato do Presidente na tela inicial ao alterar atributos (cabelo, barba, cor, óculos, humor)', () => {
    const { container } = render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    expect(screen.getByText('RETRATO DO PRESIDENTE')).toBeInTheDocument();

    // Inicialmente não tem bigode
    expect(container.querySelector('rect[x="6"][y="9"][width="4"][height="1"]')).toBeNull();

    // Clica na opção 'Bigode'
    fireEvent.click(screen.getByText('Bigode'));

    // Agora o bigode deve estar presente no SVG
    expect(container.querySelector('rect[x="6"][y="9"][width="4"][height="1"]')).not.toBeNull();

    // Clica em 'Armação Metal'
    fireEvent.click(screen.getByText('Armação Metal'));
    expect(container.querySelector('rect[stroke="#94a3b8"]')).not.toBeNull();

    // Clica em 'Otimista / Confiante'
    fireEvent.click(screen.getByText('Otimista / Confiante'));
    // Bochechas coradas de happy
    expect(container.querySelector('rect[fill="#fb7185"]')).not.toBeNull();

    // Clica em 'Calvo'
    fireEvent.click(screen.getByText('Calvo'));
    // Cabelo lateral de calvo
    expect(container.querySelector('rect[x="3"][y="5"][width="1"][height="3"]')).not.toBeNull();
  });

  it('Fluxo Novo (Etapa 2): Seleção de Dificuldades (Normal, Difícil, Musk must die)', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Passo 1 -> Passo 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText('Dificuldade')).toBeInTheDocument();

    // Verifica se os 3 modos de dificuldade estão na tela
    expect(screen.getByText(/Modo Normal/i)).toBeInTheDocument();
    expect(screen.getByText(/Modo Difícil/i)).toBeInTheDocument();
    expect(screen.getAllByText(/MUSK MUST DIE/i).length).toBeGreaterThanOrEqual(1);

    // Seleciona Musk Must Die
    const muskCard = screen.getByText(/MUSK MUST DIE \(Hardcore Implacável\)/i);
    fireEvent.click(muskCard);
    expect(screen.getByText('DIFICULDADE ATIVA')).toBeInTheDocument();

    // Volta para o modo Normal
    const normalCard = screen.getByText(/Modo Normal \(Empreendedor Tradicional\)/i);
    fireEvent.click(normalCard);

    // Avança para Etapa 3 (Sede & Imóvel)
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText('Sede & Imóvel')).toBeInTheDocument();
  });

  it('Fluxo 3 (Etapa 3): Sede Corporativa & Razão Social', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Passo 1 -> Passo 2 -> Passo 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 1 -> 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 2 -> 3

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

    // Avança para Etapa 4 (Produtos & Canal)
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText('Produtos & Canal')).toBeInTheDocument();
  });

  it('Fluxo 4 (Etapa 4): Catálogo & Canal de Vendas com obrigatoriedade de produto', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança até Etapa 4
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 1 -> 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 2 -> 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 3 -> 4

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
    expect(screen.getByText('Mobília & PCs')).toBeInTheDocument();
  });

  it('Fluxo 5 (Etapa 5): Mobília & Configuração Individual de Máquinas com Dedução Aritmética', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança para Etapa 5
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 1 -> 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 2 -> 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 3 -> 4
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 4 -> 5

    expect(screen.getByText('Mobília & PCs')).toBeInTheDocument();

    // Deve exibir botões de seleção de mesas individuais
    expect(screen.getByText('Mesa 01')).toBeInTheDocument();
    expect(screen.getByText('Mesa 02')).toBeInTheDocument();

    // Default no modo Normal (Empréstimo R$ 100.000,00):
    // 2 mesas no Centro (caução R$ 2.500,00)
    // Cada mesa = móvel B$ 450 + PC Básico B$ 1.650 = B$ 2.100,00 (Total 2 mesas = B$ 4.200,00)
    // Saldo = 100.000 - 2.500 - 4.200 = B$ 93.300,00
    expect(screen.getByText('B$ 93.300,00')).toBeInTheDocument();

    // Incrementa para 3 mesas
    const plusBtn = screen.getByRole('button', { name: '+' });
    fireEvent.click(plusBtn);

    // 3 mesas = B$ 6.300,00
    // Saldo = 100.000 - 2.500 - 6.300 = B$ 91.200,00
    expect(screen.getByText('B$ 91.200,00')).toBeInTheDocument();

    // Decrementa para 1 mesa
    const minusBtn = screen.getByRole('button', { name: '-' });
    fireEvent.click(minusBtn);
    fireEvent.click(minusBtn);
    expect(minusBtn).toBeDisabled();

    // Saldo com 1 mesa: 100.000 - 2.500 - 2.100 = B$ 95.400,00
    expect(screen.getByText('B$ 95.400,00')).toBeInTheDocument();
  });

  it('Fluxo 6 (Etapa 6): Regra Crítica CLT - Disparo de InsufficientDesksModal e bloqueio de contratação excedentária', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Avança até Etapa 5 com 2 mesas
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 1 -> 2
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 2 -> 3
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 3 -> 4
    fireEvent.click(screen.getByText(/Próxima Etapa/i)); // 4 -> 5

    // Avança para Etapa 6 (Recrutamento)
    fireEvent.click(screen.getByText(/Próxima Etapa/i));
    expect(screen.getByText('Equipe CLT')).toBeInTheDocument();

    // Default: 2 mesas e 2 candidatos já selecionados (Roberto Silva e Lucas Pimentel)
    // Tenta selecionar um 3º candidato (Tiago Mecânico)
    const thirdCandidate = screen.getByText('Tiago Mecânico');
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

  it('Fluxo 7 (Etapa 7): Inauguração, transição para game_dashboard e setup do Redux', () => {
    render(
      <Provider store={store}>
        <NewGameWizardTemplate />
      </Provider>
    );

    // Passo 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7
    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByText(/Próxima Etapa/i));
    }

    expect(screen.getByText('Inauguração')).toBeInTheDocument();
    expect(screen.getByText(/TUDO PRONTO PARA A INAUGURAÇÃO!/i)).toBeInTheDocument();

    const inaugurateBtn = screen.getByText(/🎉 CORTAR A FAIXA & INAUGURAR EMPRESA!/i);
    fireEvent.click(inaugurateBtn);

    const state = store.getState();
    expect(state.game.screenMode).toBe('game_dashboard');
    expect(state.game.dayPhase).toBe('planning');
    expect(state.game.time.day).toBe(2);
    expect(state.game.difficulty).toBe('normal');
    expect(state.game.taxRate).toBe(0.06);
    expect(state.company.workstations.length).toBe(2);
    expect(state.company.workstations[0].assignedEmployeeId).not.toBeNull();
    expect(state.employee.employees.length).toBe(2);
    expect(state.finance.cash).toBe(93300); // 100000 - 2500 - 4200
  });
});
