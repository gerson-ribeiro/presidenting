import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { tickHour } from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer, {
  triggerMacroShock,
  advanceMacroShockDay,
  clearMacroShock,
} from '@/Core/Redux/slices/marketSlice';
import { MACRO_SHOCKS_CATALOG } from '@/Shared/Constants/macroShocksCatalog';
import {
  rollDailyMacroShock,
  generateDailyMarketUpdate,
  createInitialMarketState,
} from '@/GameEngine/Market/marketEngine';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { MarketNewspaperModal } from '@/UI/Components/organisms/MarketNewspaperModal';
import { CompetitorMarket } from '@/UI/Components/organisms/CompetitorMarket';
import type { MacroeconomicShock } from '@/Shared/Types';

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

describe('Fluxo 25: Crises Macroeconômicas, Choques Setoriais & Sátiras Corporativas', () => {
  it('deve possuir catálogo estruturado com pelo menos 8 choques cômicos ricos', () => {
    expect(MACRO_SHOCKS_CATALOG.length).toBeGreaterThanOrEqual(8);
    MACRO_SHOCKS_CATALOG.forEach((shock) => {
      expect(shock.id).toBeTruthy();
      expect(shock.title).toBeTruthy();
      expect(shock.headline).toBeTruthy();
      expect(shock.description).toBeTruthy();
      expect(shock.humorousQuote).toBeTruthy();
      expect(shock.durationDays).toBeGreaterThan(0);
      expect(shock.icon).toBeTruthy();
      expect(['leve', 'moderada', 'caotica']).toContain(shock.severity);
      expect(shock.effects).toBeDefined();
    });
  });

  it('deve gerenciar ativação, dias restantes e encerramento de choque no Redux', () => {
    const store = createTestStore();
    const template = MACRO_SHOCKS_CATALOG[0]; // Apagão do Café
    const shock: MacroeconomicShock = {
      ...template,
      daysRemaining: 2,
    };

    // Ativação
    store.dispatch(triggerMacroShock(shock));
    expect(store.getState().market.activeMacroShock?.id).toBe(shock.id);
    expect(store.getState().market.macroShocksHistory).toContain(shock.id);

    // Avanço de 1 dia
    store.dispatch(advanceMacroShockDay());
    expect(store.getState().market.activeMacroShock?.daysRemaining).toBe(1);

    // Avanço até expirar
    store.dispatch(advanceMacroShockDay());
    expect(store.getState().market.activeMacroShock).toBeNull();

    // Limpeza manual
    store.dispatch(triggerMacroShock(shock));
    store.dispatch(clearMacroShock());
    expect(store.getState().market.activeMacroShock).toBeNull();
  });

  it('deve sortear choques procedurais respeitando carência inicial de dias', () => {
    // Dias 1 e 2 não devem ter choque (período de carência)
    expect(rollDailyMacroShock(1, null, [])).toBeNull();
    expect(rollDailyMacroShock(2, null, [])).toBeNull();

    // Se já houver choque ativo com dias restantes, mantém o atual
    const active: MacroeconomicShock = {
      ...MACRO_SHOCKS_CATALOG[1],
      daysRemaining: 2,
    };
    expect(rollDailyMacroShock(5, active, [])?.id).toBe(active.id);
  });

  it('deve gerar manchete de plantão e oscilação nas ações quando houver choque ativo', () => {
    const marketState = createInitialMarketState();
    const shock: MacroeconomicShock = {
      ...MACRO_SHOCKS_CATALOG.find((s) => s.id === 'shock_capivaras_fibra')!, // Afeta Tecnologia com -22%
      daysRemaining: 3,
    };
    marketState.activeMacroShock = shock;

    const update = generateDailyMarketUpdate(marketState, 3);

    // Deve ter a notícia de plantão no início
    const plantaoNews = update.todayNews.find((n) => n.headline.includes('PLANTÃO URGENTE'));
    expect(plantaoNews).toBeDefined();
    expect(plantaoNews?.body).toContain(shock.humorousQuote);

    // Ações do setor de Tecnologia (Nebula Tech) devem ter sofrido forte impacto negativo
    const nebula = update.updatedCompetitors.find((c) => c.ticker === 'NEBU4')!;
    expect(nebula.stockPrice).toBeLessThan(nebula.stockPriceYesterday);
  });

  it('deve aplicar overhead financeiro e variação de moral no fechamento das 18:00', () => {
    const store = createTestStore();
    const shockWithOverhead: MacroeconomicShock = {
      ...MACRO_SHOCKS_CATALOG.find((s) => s.id === 'shock_fiscalizacao_pao_queijo')!, // Overhead de B$ 650
      daysRemaining: 2,
    };
    store.dispatch(triggerMacroShock(shockWithOverhead));

    // Avançar até 18:00
    while (store.getState().game.time.hour < 18) {
      store.dispatch(tickHour());
    }

    processHourlyEconomy(store.dispatch, store.getState());

    // Extrato deve conter a despesa de crise
    const crisisExpense = store.getState().finance.history.find((h) => h.description.includes('Despesa de Crise'));
    expect(crisisExpense).toBeDefined();
    expect(crisisExpense?.amount).toBe(shockWithOverhead.effects.dailyOverheadCost);
  });

  it('deve renderizar a edição extraordinária no jornal e alertas visuais no mercado', () => {
    const shock: MacroeconomicShock = {
      ...MACRO_SHOCKS_CATALOG.find((s) => s.id === 'shock_beach_tennis')!, // Beach Tennis
      daysRemaining: 2,
    };

    // 1. Renderiza no MarketNewspaperModal
    render(
      <MarketNewspaperModal
        isOpen={true}
        onClose={vi.fn()}
        day={4}
        news={[]}
        competitors={[]}
        portfolio={{}}
        activeMacroShock={shock}
      />
    );

    expect(screen.getByText(/EDIÇÃO EXTRAORDINÁRIA/i)).toBeInTheDocument();
    expect(screen.getByText(/Surto Coletivo de Beach Tennis/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(shock.humorousQuote, 'i'))).toBeInTheDocument();
    expect(screen.getByText(/2 DIAS RESTANTES/i)).toBeInTheDocument();

    // 2. Renderiza no CompetitorMarket
    const compConsulting = {
      id: 'comp-solaris',
      name: 'Solaris Inovação',
      ticker: 'SOLR3',
      sector: 'Consultoria' as const,
      description: 'Consultoria de inovação.',
      valuation: 5600000,
      reputation: 80,
      stockPrice: 55.40,
      stockPriceYesterday: 55.40,
      priceHistory: [55.40],
      employeesCount: 50,
      keyEmployees: [],
      totalShares: 100000,
      takeoverStatus: 'independent' as const,
      subsidiaryProfitDaily: 2000,
      complianceStatus: 'idonea' as const,
    };

    render(
      <CompetitorMarket
        competitors={[compConsulting]}
        portfolio={{}}
        activeConsulting={[]}
        cash={100000}
        employees={[]}
        activeMacroShock={shock}
        onBuyStock={vi.fn()}
        onSellStock={vi.fn()}
        onSignConsultingContract={vi.fn()}
        onCancelConsultingContract={vi.fn()}
        onOpenNewspaper={vi.fn()}
      />
    );

    expect(screen.getByText(/IMPACTADA PELA CRISE/i)).toBeInTheDocument();
  });
});
