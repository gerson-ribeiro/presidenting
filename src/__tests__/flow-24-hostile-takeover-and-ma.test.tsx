import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer, { tickHour } from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer, {
  takeoverAsSubsidiary,
  mergeCompetitor,
  liquidateCompetitorAssets,
  addTakeoverProfitEarned,
  buyEspionageReport,
} from '@/Core/Redux/slices/marketSlice';
import {
  calculateOwnershipPercentage,
  getOwnershipTier,
  generateCorporateEspionageReport,
} from '@/GameEngine/Market/marketEngine';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { CompetitorMarket } from '@/UI/Components/organisms/CompetitorMarket';
import type { CompetitorCompany } from '@/Shared/Types';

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

describe('Fluxo 24: Fusões & Aquisições (M&A), Hostile Takeover & Espionagem Corporativa', () => {
  it('deve calcular corretamente a porcentagem acionária e os tiers de governança', () => {
    const totalShares = 100000;

    // Minoritário (< 10%)
    expect(calculateOwnershipPercentage(5000, totalShares)).toBe(5);
    expect(getOwnershipTier(calculateOwnershipPercentage(5000, totalShares))).toBe('minority');

    // Acionista Relevante / Conselho (10% - 24.9%)
    expect(calculateOwnershipPercentage(15000, totalShares)).toBe(15);
    expect(getOwnershipTier(calculateOwnershipPercentage(15000, totalShares))).toBe('relevant');

    // Veto & Bloqueio / Influência (25% - 50%)
    expect(calculateOwnershipPercentage(35000, totalShares)).toBe(35);
    expect(getOwnershipTier(calculateOwnershipPercentage(35000, totalShares))).toBe('influential');

    // Controle Majoritário / Takeover Hostil (> 50%)
    expect(calculateOwnershipPercentage(50100, totalShares)).toBe(50.1);
    expect(getOwnershipTier(calculateOwnershipPercentage(50100, totalShares))).toBe('controlling');
  });

  it('deve atualizar o status de takeover no Redux para subsidiária, fusão e liquidação', () => {
    const store = createTestStore();
    const competitorId = store.getState().market.competitors[0].id;

    // 1. Subsidiária
    store.dispatch(takeoverAsSubsidiary({ companyId: competitorId, appointedLeaderId: 'emp-leader-1' }));
    let comp = store.getState().market.competitors.find((c) => c.id === competitorId)!;
    expect(comp.takeoverStatus).toBe('subsidiary');
    expect(comp.appointedLeaderId).toBe('emp-leader-1');

    // 2. Fusão
    store.dispatch(mergeCompetitor({ companyId: competitorId }));
    comp = store.getState().market.competitors.find((c) => c.id === competitorId)!;
    expect(comp.takeoverStatus).toBe('merged');

    // 3. Liquidação
    store.dispatch(liquidateCompetitorAssets({ companyId: competitorId }));
    comp = store.getState().market.competitors.find((c) => c.id === competitorId)!;
    expect(comp.takeoverStatus).toBe('liquidated');

    // 4. Lucros acumulados de holding
    store.dispatch(addTakeoverProfitEarned(2500));
    expect(store.getState().market.totalTakeoverProfitsEarned).toBe(2500);
  });

  it('deve gerar e armazenar relatórios de espionagem corporativa', () => {
    const store = createTestStore();
    const competitor = store.getState().market.competitors[0];

    const report = generateCorporateEspionageReport(competitor, 5);
    expect(report.companyId).toBe(competitor.id);
    expect(report.companyName).toBe(competitor.name);
    expect(report.day).toBe(5);
    expect(report.cost).toBeGreaterThan(0);
    expect(report.headlinePreview).toBeTruthy();
    expect(report.priceForecast).toBeTruthy();

    store.dispatch(buyEspionageReport(report));
    expect(store.getState().market.espionageReports.length).toBe(1);
    expect(store.getState().market.espionageReports[0].id).toBe(report.id);
  });

  it('deve creditar lucros diários de subsidiárias às 18:00 no motor econômico', () => {
    const store = createTestStore();
    const competitorId = store.getState().market.competitors[0].id;
    const subsidiaryProfit = store.getState().market.competitors[0].subsidiaryProfitDaily;

    // Converter para subsidiária
    store.dispatch(takeoverAsSubsidiary({ companyId: competitorId }));

    // Avançar até às 18:00
    while (store.getState().game.time.hour < 18) {
      store.dispatch(tickHour());
    }

    // Processar expediente às 18:00
    processHourlyEconomy(store.dispatch, store.getState());

    // Lucros de subsidiária foram contabilizados no totalTakeoverProfitsEarned e no extrato financeiro
    expect(store.getState().market.totalTakeoverProfitsEarned).toBe(subsidiaryProfit);
    const revenueEntry = store.getState().finance.history.find((h) => h.description.includes('Holding M&A'));
    expect(revenueEntry).toBeDefined();
    expect(revenueEntry?.amount).toBe(subsidiaryProfit);
  });

  it('deve renderizar a aba de M&A e permitir deliberação de takeover quando possuir 50.1%+ de controle', () => {
    const onTakeoverAsSubsidiary = vi.fn();
    const onMergeCompetitor = vi.fn();
    const onLiquidateCompetitor = vi.fn();
    const onBuyEspionageReport = vi.fn();

    const competitorMajor: CompetitorCompany = {
      id: 'comp-test-takeover',
      name: 'Rival Alvo SA',
      ticker: 'RIVL3',
      sector: 'Varejo',
      description: 'Rede varejista concorrente.',
      valuation: 1000000,
      reputation: 50,
      stockPrice: 10,
      stockPriceYesterday: 10,
      priceHistory: [10],
      employeesCount: 50,
      keyEmployees: [],
      totalShares: 100000,
      takeoverStatus: 'independent',
      subsidiaryProfitDaily: 1500,
      complianceStatus: 'idonea',
      consultingDemand: {
        id: 'demand-test-1',
        title: 'Otimização Logística',
        description: 'Otimização de rotas',
        dailyPayment: 1200,
        durationDays: 5,
        minCompetence: 50,
      },
    };

    const competitorMinor: CompetitorCompany = {
      id: 'comp-test-minor',
      name: 'Alvo Espionagem SA',
      ticker: 'ALVO3',
      sector: 'Tecnologia',
      description: 'Concorrente de tecnologia.',
      valuation: 2000000,
      reputation: 40,
      stockPrice: 20,
      stockPriceYesterday: 20,
      priceHistory: [20],
      employeesCount: 60,
      keyEmployees: [],
      totalShares: 100000,
      takeoverStatus: 'independent',
      subsidiaryProfitDaily: 1800,
      complianceStatus: 'investigada',
      consultingDemand: null,
    };

    // Carteira: 55.000 ações de Rival Alvo (55% > 50.1%) e 15.000 de Alvo Espionagem (15% >= 10%)
    const portfolio = {
      'comp-test-takeover': {
        companyId: 'comp-test-takeover',
        sharesCount: 55000,
        averagePrice: 10,
        totalInvested: 550000,
      },
      'comp-test-minor': {
        companyId: 'comp-test-minor',
        sharesCount: 15000,
        averagePrice: 20,
        totalInvested: 300000,
      },
    };

    render(
      <CompetitorMarket
        competitors={[competitorMajor, competitorMinor]}
        portfolio={portfolio}
        activeConsulting={[]}
        cash={500000}
        employees={[]}
        onBuyStock={vi.fn()}
        onSellStock={vi.fn()}
        onSignConsultingContract={vi.fn()}
        onCancelConsultingContract={vi.fn()}
        onOpenNewspaper={vi.fn()}
        onTakeoverAsSubsidiary={onTakeoverAsSubsidiary}
        onMergeCompetitor={onMergeCompetitor}
        onLiquidateCompetitor={onLiquidateCompetitor}
        onBuyEspionageReport={onBuyEspionageReport}
      />
    );

    // Navegar para a sub-aba de M&A
    const maTabBtn = screen.getByText(/M&A & Takeover Hostil/i);
    expect(maTabBtn).toBeInTheDocument();
    fireEvent.click(maTabBtn);

    // Verificar controle exibido
    expect(screen.getByText('Rival Alvo SA')).toBeInTheDocument();
    expect(screen.getByText('55%')).toBeInTheDocument();

    // Botões de deliberação devem estar disponíveis para a empresa controlada
    const subsidiaryBtn = screen.getByText(/Manter como Subsidiária/i);
    expect(subsidiaryBtn).toBeInTheDocument();
    fireEvent.click(subsidiaryBtn);
    expect(onTakeoverAsSubsidiary).toHaveBeenCalledWith('comp-test-takeover', undefined);

    const mergeBtn = screen.getByText(/Fusão & Absorção/i);
    expect(mergeBtn).toBeInTheDocument();
    fireEvent.click(mergeBtn);
    expect(onMergeCompetitor).toHaveBeenCalledWith('comp-test-takeover');

    const liquidateBtn = screen.getByText(/Liquidar Ativos/i);
    expect(liquidateBtn).toBeInTheDocument();
    fireEvent.click(liquidateBtn);
    expect(onLiquidateCompetitor).toHaveBeenCalledWith('comp-test-takeover');

    // Botão de espionagem deve estar disponível na empresa com 15% (pois posse >= 10%)
    const espionageBtn = screen.getByText(/Espionar/i);
    expect(espionageBtn).toBeInTheDocument();
    fireEvent.click(espionageBtn);
    expect(onBuyEspionageReport).toHaveBeenCalledWith('comp-test-minor');
  });
});
