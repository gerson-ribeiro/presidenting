import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { setGameDifficulty, tickHour } from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer, { setInitialFinance, addRevenue } from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { DIFFICULTY_OPTIONS } from '@/Shared/Constants/difficultyCatalog';
import { COMPUTER_PRESETS, BASE_DESK_FURNITURE_COST } from '@/Shared/Constants/hardwareCatalog';
import { IT_SERVICE_CATALOG } from '@/Shared/Constants/itServiceCatalog';
import { CANDIDATE_TALENT_POOL } from '@/Shared/Constants/candidatePool';
import { SUPPLIER_CATALOG } from '@/Shared/Constants/supplierCatalog';
import { FinancialLedger } from '@/UI/Components/organisms/FinancialLedger';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';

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

describe('Fluxo 17: Níveis de Dificuldade, Preços Reais, TI Terceirizada & Tooltips [?]', () => {
  it('1. Deve possuir os 3 níveis de dificuldade com empréstimos e impostos calibrados', () => {
    expect(DIFFICULTY_OPTIONS.length).toBe(3);

    const normal = DIFFICULTY_OPTIONS.find((d) => d.id === 'normal');
    expect(normal).toBeDefined();
    expect(normal?.startingLoan).toBe(100000);
    expect(normal?.taxRate).toBe(0.06);
    expect(normal?.monthlyInstallment).toBe(3800);

    const dificil = DIFFICULTY_OPTIONS.find((d) => d.id === 'dificil');
    expect(dificil).toBeDefined();
    expect(dificil?.startingLoan).toBe(60000);
    expect(dificil?.taxRate).toBe(0.12);
    expect(dificil?.monthlyInstallment).toBe(2950);

    const musk = DIFFICULTY_OPTIONS.find((d) => d.id === 'musk_must_die');
    expect(musk).toBeDefined();
    expect(musk?.startingLoan).toBe(30000);
    expect(musk?.taxRate).toBe(0.20);
    expect(musk?.monthlyInstallment).toBe(2450);
  });

  it('2. Deve conter preços reais de mercado para computadores e notebooks corporativos', () => {
    expect(BASE_DESK_FURNITURE_COST).toBe(450);

    const basicPc = COMPUTER_PRESETS.find((p) => p.id === 'preset-pc-basic');
    expect(basicPc).toBeDefined();
    expect(basicPc?.totalCost).toBe(1650);

    const notebookEntry = COMPUTER_PRESETS.find((p) => p.id === 'preset-notebook-entry');
    expect(notebookEntry).toBeDefined();
    expect(notebookEntry?.totalCost).toBe(1950);

    const dellVostro = COMPUTER_PRESETS.find((p) => p.id === 'preset-notebook-corporate');
    expect(dellVostro).toBeDefined();
    expect(dellVostro?.totalCost).toBe(4150);

    const workstation = COMPUTER_PRESETS.find((p) => p.id === 'preset-pc-workstation');
    expect(workstation).toBeDefined();
    expect(workstation?.totalCost).toBe(6350);

    const macbook = COMPUTER_PRESETS.find((p) => p.id === 'preset-notebook-mac');
    expect(macbook).toBeDefined();
    expect(macbook?.totalCost).toBe(8499);
  });

  it('3. Deve possuir catálogo expandido com 4 terceirizadas de TI e 30+ candidatos', () => {
    expect(IT_SERVICE_CATALOG.length).toBe(4);
    expect(IT_SERVICE_CATALOG[0].id).toBe('it-bytefix');
    expect(IT_SERVICE_CATALOG[1].id).toBe('it-cybercare');
    expect(IT_SERVICE_CATALOG[2].id).toBe('it-titantech');
    expect(IT_SERVICE_CATALOG[3].id).toBe('it-omnicloud');

    expect(CANDIDATE_TALENT_POOL.length).toBeGreaterThanOrEqual(30);
    expect(SUPPLIER_CATALOG.length).toBeGreaterThanOrEqual(6);
  });

  it('4. FinancialLedger deve exibir catálogo de TI terceirizada e permitir troca de empresa', () => {
    const handleSelectIT = vi.fn();
    const handleSetService = vi.fn();

    render(
      <FinancialLedger
        cash={50000}
        bankLoan={{
          principal: 100000,
          interestRateMonthly: 0.025,
          monthlyInstallment: 3800,
          remainingInstallments: 36,
          totalDebtRemaining: 136800,
        }}
        monthlyRent={2500}
        history={[]}
        monthRevenue={15000}
        monthExpenses={4000}
        itSupportService="none"
        itSupportOptionId="it-bytefix"
        taxRate={0.06}
        onPayOffLoanChunk={vi.fn()}
        onSetITSupportService={handleSetService}
        onSelectITOption={handleSelectIT}
      />
    );

    // Deve exibir as opções de TI
    expect(screen.getByText('ByteFix Suporte Básico')).toBeInTheDocument();
    expect(screen.getByText('CyberCare Pro Helpdesk')).toBeInTheDocument();
    expect(screen.getByText('Titan Tech Enterprise IT')).toBeInTheDocument();
    expect(screen.getByText('OmniCloud 24/7 Managed IT')).toBeInTheDocument();

    // Clica para contratar CyberCare
    const hireButtons = screen.getAllByRole('button', { name: /Contratar/i });
    fireEvent.click(hireButtons[1]); // Segundo botão (CyberCare)

    expect(handleSelectIT).toHaveBeenCalledWith('it-cybercare');
  });

  it('5. PixelTooltip deve exibir botão [?] e renderizar popover com explicação ao ser acionado', () => {
    render(
      <PixelTooltip
        title="Impostos Governamentais"
        content="Alíquota diária cobrada pelo governo sobre todo o faturamento da empresa."
      />
    );

    const questionBtn = screen.getByRole('button', { name: /Dúvida: Impostos Governamentais/i });
    expect(questionBtn).toBeInTheDocument();

    // Inicialmente o popover não está visível
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Clica no botão [?]
    fireEvent.click(questionBtn);

    // Deve renderizar o popover com título e conteúdo
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(screen.getByText('Impostos Governamentais')).toBeInTheDocument();
    expect(screen.getByText(/Alíquota diária cobrada pelo governo/i)).toBeInTheDocument();
  });

  it('6. financialEngine deve debitar impostos governamentais no final do expediente com base na alíquota da dificuldade', () => {
    const store = createTestStore();

    // Configura dificuldade difícil (12% de imposto)
    store.dispatch(setGameDifficulty({ difficulty: 'dificil', taxRate: 0.12 }));
    store.dispatch(
      setInitialFinance({
        startingCash: 60000,
        monthlyRent: 2000,
        initialDeposit: 2000,
      })
    );

    // Simula receita faturada no dia de R$ 10.000,00
    store.dispatch(
      addRevenue({
        amount: 10000,
        category: 'vendas',
        description: 'Vendas comerciais no atacado',
        day: 1,
        month: 1,
      })
    );

    // Avança relógio até as 18:00 (fim do expediente)
    for (let h = 8; h < 18; h++) {
      store.dispatch(tickHour());
    }

    processHourlyEconomy(store.dispatch, store.getState());

    // 12% de R$ 10.000 = R$ 1.200 de impostos recolhidos
    const state = store.getState();
    const taxEntry = state.finance.history.find((h) => h.description.includes('Tributos Federais'));
    expect(taxEntry).toBeDefined();
    expect(taxEntry?.amount).toBe(1200);
  });
});
