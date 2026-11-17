import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { tickHour } from '@/Core/Redux/slices/gameSlice';
import companyReducer, {
  startPatentResearch,
  advancePatentResearchDay,
  registerPatentINPI,
} from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { PATENTS_CATALOG } from '@/Shared/Constants/patentsCatalog';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { ProductCatalog } from '@/UI/Components/organisms/ProductCatalog';
import type { PatentTech } from '@/Shared/Types';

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

describe('Fluxo 23: P&D, Patentes Industriais & Royalties no INPI', () => {
  it('deve possuir catálogo estruturado com 6 patentes tecnológicas', () => {
    expect(PATENTS_CATALOG.length).toBe(6);
    PATENTS_CATALOG.forEach((patent) => {
      expect(patent.id).toBeTruthy();
      expect(patent.name).toBeTruthy();
      expect(patent.researchCost).toBeGreaterThan(0);
      expect(patent.researchDaysTotal).toBeGreaterThan(0);
      expect(patent.inpiRegistrationCost).toBeGreaterThan(0);
      expect(patent.dailyRoyaltiesRevenue).toBeGreaterThan(0);
      expect(patent.perkSummary).toBeTruthy();
      expect(patent.status).toBe('locked');
    });
  });

  it('deve iniciar pesquisa de P&D, avançar dias e concluir o projeto', () => {
    const store = createTestStore();
    const patentId = PATENTS_CATALOG[0].id; // Algoritmo Preditivo de Vendas

    // Iniciar P&D
    store.dispatch(startPatentResearch({ patentId }));
    let state = store.getState().company;
    expect(state.activeResearchId).toBe(patentId);
    let p = state.patents.find((item) => item.id === patentId)!;
    expect(p.status).toBe('researching');
    expect(p.researchDaysProgress).toBe(0);

    // Avançar dias de pesquisa
    for (let day = 0; day < p.researchDaysTotal; day++) {
      store.dispatch(advancePatentResearchDay());
    }

    state = store.getState().company;
    p = state.patents.find((item) => item.id === patentId)!;
    expect(p.status).toBe('completed');
    expect(p.researchDaysProgress).toBe(p.researchDaysTotal);
    expect(state.activeResearchId).toBeNull();
  });

  it('deve registrar patente no INPI e aumentar a reputação da empresa', () => {
    const store = createTestStore();
    const patentId = PATENTS_CATALOG[0].id;

    const initialReputation = store.getState().company.reputation;
    store.dispatch(registerPatentINPI({ patentId, day: 4 }));

    const state = store.getState().company;
    const p = state.patents.find((item) => item.id === patentId)!;
    expect(p.status).toBe('registered_inpi');
    expect(p.registeredAtDay).toBe(4);
    expect(state.reputation).toBeGreaterThan(initialReputation);
  });

  it('deve creditar royalties passivos diários de patentes registradas no INPI no fim do expediente', () => {
    const store = createTestStore();
    const patent = PATENTS_CATALOG[0];

    // Registra a patente no INPI
    store.dispatch(registerPatentINPI({ patentId: patent.id, day: 1 }));

    // Simula as 18:00 (fim do expediente)
    for (let h = store.getState().game.time.hour; h < 18; h++) {
      store.dispatch(tickHour());
    }

    processHourlyEconomy(store.dispatch, store.getState());

    const royaltyEntry = store.getState().finance.history.find((h) => h.description.includes('Royalties'));
    expect(royaltyEntry).toBeDefined();
    expect(royaltyEntry?.amount).toBe(patent.dailyRoyaltiesRevenue);
    expect(store.getState().company.totalRoyaltiesEarned).toBeGreaterThanOrEqual(patent.dailyRoyaltiesRevenue);
  });

  it('deve renderizar a aba de P&D & Patentes no ProductCatalog com cards e botões interativos', () => {
    const mockPatents: PatentTech[] = [
      {
        id: 'patent_1',
        name: 'Algoritmo de Vendas',
        category: 'vendas',
        description: 'Rede neural para vendas.',
        researchCost: 3500,
        researchDaysTotal: 3,
        researchDaysProgress: 0,
        inpiRegistrationCost: 2000,
        dailyRoyaltiesRevenue: 350,
        perkSummary: '+25% vendas e B$ 350/dia em royalties',
        icon: '📈',
        status: 'locked',
      },
      {
        id: 'patent_2',
        name: 'Esteira Automatizada',
        category: 'producao',
        description: 'Mecanismo modular.',
        researchCost: 5000,
        researchDaysTotal: 4,
        researchDaysProgress: 4,
        inpiRegistrationCost: 2800,
        dailyRoyaltiesRevenue: 450,
        perkSummary: '+30% produção e B$ 450/dia em royalties',
        icon: '⚙️',
        status: 'completed',
      },
      {
        id: 'patent_3',
        name: 'Gabinete Criogênico',
        category: 'tecnologia',
        description: 'Gabinete anti-calor.',
        researchCost: 4000,
        researchDaysTotal: 3,
        researchDaysProgress: 3,
        inpiRegistrationCost: 2200,
        dailyRoyaltiesRevenue: 380,
        perkSummary: 'Zera quebra de PCs e B$ 380/dia em royalties',
        icon: '❄️',
        status: 'registered_inpi',
        registeredAtDay: 2,
      },
    ];

    const handleStartResearch = vi.fn();
    const handleRegister = vi.fn();

    render(
      <ProductCatalog
        products={[]}
        cash={10000}
        patents={mockPatents}
        activeResearchId={null}
        totalRoyaltiesEarned={760}
        onProduceBatch={vi.fn()}
        onStartPatentResearch={handleStartResearch}
        onRegisterPatentINPI={handleRegister}
      />
    );

    // Clica na 3ª aba de Patentes
    const patentesTabBtn = screen.getByText(/P&D & Patentes INPI/i);
    expect(patentesTabBtn).toBeInTheDocument();
    fireEvent.click(patentesTabBtn);

    // Valida títulos e badges
    expect(screen.getByText(/Laboratório de P&D & Registro de Patentes no INPI/i)).toBeInTheDocument();
    expect(screen.getByText(/Algoritmo de Vendas/i)).toBeInTheDocument();
    expect(screen.getByText(/Esteira Automatizada/i)).toBeInTheDocument();
    expect(screen.getByText(/Gabinete Criogênico/i)).toBeInTheDocument();

    // Ações
    const startResearchBtn = screen.getByText(/Iniciar P&D/i);
    fireEvent.click(startResearchBtn);
    expect(handleStartResearch).toHaveBeenCalledWith('patent_1');

    const registerInpiBtn = screen.getByText(/Depositar Patente no INPI/i);
    fireEvent.click(registerInpiBtn);
    expect(handleRegister).toHaveBeenCalledWith('patent_2');

    expect(screen.getByText(/Patente protegida no INPI/i)).toBeInTheDocument();
  });
});
