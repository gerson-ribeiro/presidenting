import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import marketReducer, {
  buyStock,
  sellStock,
  signConsultingContract,
  cancelConsultingContract,
  processDailyMarket,
} from '@/Core/Redux/slices/marketSlice';
import { MarketNewspaperModal } from '@/UI/Components/organisms/MarketNewspaperModal';
import { CompetitorMarket } from '@/UI/Components/organisms/CompetitorMarket';
import { INITIAL_COMPETITORS, createInitialMarketState } from '@/GameEngine/Market/marketEngine';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import type { Employee, MarketNewsArticle } from '@/Shared/Types';

describe('Fluxo 15: Mercado, Concorrentes, Ações, Consultoria e Gazeta dos Negócios', () => {
  const mockEmployees: Employee[] = [
    {
      id: 'emp-1',
      name: 'Carlos Senior',
      avatarSeed: 1,
      role: 'analista',
      department: 'Producao',
      salary: 4400,
      contractType: 'CLT',
      needsWorkstation: true,
      workstationId: 'ws-1',
      morale: 80,
      energy: 90,
      productivity: 85,
      skills: { competence: 85, loyalty: 80, drama: 10, initiative: 75 },
      relationshipIds: {},
      status: 'working',
      currentThought: 'Focado no trabalho.',
      hiredAtDay: 1,
    },
    {
      id: 'emp-2',
      name: 'Ana Junior',
      avatarSeed: 2,
      role: 'assistente',
      department: 'Vendas',
      salary: 2200,
      contractType: 'CLT',
      needsWorkstation: true,
      workstationId: 'ws-2',
      morale: 70,
      energy: 80,
      productivity: 60,
      skills: { competence: 55, loyalty: 90, drama: 5, initiative: 40 },
      relationshipIds: {},
      status: 'working',
      currentThought: 'Aprendendo rotinas.',
      hiredAtDay: 1,
    },
  ];

  describe('1. Redux marketSlice: Negociação de Ações e Portfólio', () => {
    it('deve comprar ações e calcular preço médio e total investido corretamente', () => {
      let state = createInitialMarketState();

      // Compra 10 ações a R$ 40,00
      state = marketReducer(
        state,
        buyStock({ companyId: 'comp-nebula', shares: 10, price: 40.0 })
      );

      expect(state.portfolio['comp-nebula']).toBeDefined();
      expect(state.portfolio['comp-nebula'].sharesCount).toBe(10);
      expect(state.portfolio['comp-nebula'].totalInvested).toBe(400);
      expect(state.portfolio['comp-nebula'].averagePrice).toBe(40.0);

      // Nova compra: 10 ações a R$ 50,00 -> total 20 ações, R$ 900 investidos, médio R$ 45,00
      state = marketReducer(
        state,
        buyStock({ companyId: 'comp-nebula', shares: 10, price: 50.0 })
      );

      expect(state.portfolio['comp-nebula'].sharesCount).toBe(20);
      expect(state.portfolio['comp-nebula'].totalInvested).toBe(900);
      expect(state.portfolio['comp-nebula'].averagePrice).toBe(45.0);
    });

    it('deve vender ações parcialmente e ajustar o saldo ou zerar a posição', () => {
      let state = createInitialMarketState();

      // Compra 20 ações a R$ 30,00
      state = marketReducer(
        state,
        buyStock({ companyId: 'comp-vortex', shares: 20, price: 30.0 })
      );

      // Vende 10 ações
      state = marketReducer(
        state,
        sellStock({ companyId: 'comp-vortex', shares: 10, price: 35.0 })
      );

      expect(state.portfolio['comp-vortex'].sharesCount).toBe(10);
      expect(state.portfolio['comp-vortex'].totalInvested).toBe(300);

      // Vende as 10 restantes -> zera a posição
      state = marketReducer(
        state,
        sellStock({ companyId: 'comp-vortex', shares: 10, price: 36.0 })
      );

      expect(state.portfolio['comp-vortex']).toBeUndefined();
    });
  });

  describe('2. Redux marketSlice: Contratos de Consultoria e Atualização Diária', () => {
    it('deve assinar contrato de consultoria com colaborador qualificado e limpar a demanda da empresa', () => {
      let state = createInitialMarketState();
      const compWithDemand = state.competitors.find((c) => c.consultingDemand);
      expect(compWithDemand).toBeDefined();

      const compId = compWithDemand!.id;
      const initialDemandTitle = compWithDemand!.consultingDemand!.title;

      state = marketReducer(
        state,
        signConsultingContract({
          companyId: compId,
          employeeId: 'emp-1',
          employeeName: 'Carlos Senior',
        })
      );

      expect(state.activeConsulting.length).toBe(1);
      expect(state.activeConsulting[0].assignedEmployeeName).toBe('Carlos Senior');
      expect(state.activeConsulting[0].title).toBe(initialDemandTitle);

      // Demanda da empresa foi consumida
      const updatedComp = state.competitors.find((c) => c.id === compId);
      expect(updatedComp!.consultingDemand).toBeNull();
    });

    it('deve permitir cancelar contrato de consultoria', () => {
      let state = createInitialMarketState();
      state = marketReducer(
        state,
        signConsultingContract({
          companyId: 'comp-nebula',
          employeeId: 'emp-1',
          employeeName: 'Carlos Senior',
        })
      );

      const contractId = state.activeConsulting[0].id;
      state = marketReducer(state, cancelConsultingContract({ contractId }));
      expect(state.activeConsulting.length).toBe(0);
    });

    it('processDailyMarket deve avançar dias restantes e gerar novas notícias e cotações', () => {
      let state = createInitialMarketState();
      state = marketReducer(
        state,
        signConsultingContract({
          companyId: 'comp-solaris',
          employeeId: 'emp-1',
          employeeName: 'Carlos Senior',
        })
      );

      const daysBefore = state.activeConsulting[0].daysRemaining;

      state = marketReducer(state, processDailyMarket({ day: 2 }));

      expect(state.todayNews.length).toBeGreaterThan(0);
      expect(state.activeConsulting[0].daysRemaining).toBe(daysBefore - 1);
      expect(state.isNewspaperModalOpen).toBe(true);
      expect(state.hasReadNewspaperToday).toBe(false);
    });
  });

  describe('3. Organism: MarketNewspaperModal (Gazeta dos Negócios)', () => {
    const mockNews: MarketNewsArticle[] = [
      {
        id: 'news-1',
        day: 1,
        headline: 'Nebula Tech fecha contrato milionário com governo',
        ticker: 'NEBU4',
        companyName: 'Nebula Tech',
        category: 'partnership',
        sentiment: 'bullish',
        expectedChangePercent: 12,
        body: 'A provedora em nuvem expandiu suas operações na América Latina com grande entusiasmo dos analistas.',
      },
      {
        id: 'news-2',
        day: 1,
        headline: 'OmniCorp enfrenta auditoria e ações recuam',
        ticker: 'OMNI3',
        companyName: 'OmniCorp',
        category: 'earnings',
        sentiment: 'bearish',
        expectedChangePercent: -8,
        body: 'Custos logísticos pressionaram margens do e-commerce.',
      },
    ];

    it('deve renderizar a manchete, cotações de pregão e resumo do portfólio', () => {
      const onClose = vi.fn();
      const onStartDay = vi.fn();
      const onGoToMarket = vi.fn();

      render(
        <MarketNewspaperModal
          isOpen={true}
          onClose={onClose}
          day={1}
          news={mockNews}
          competitors={INITIAL_COMPETITORS}
          portfolio={{
            'comp-nebula': {
              companyId: 'comp-nebula',
              sharesCount: 50,
              totalInvested: 2000,
              averagePrice: 40.0,
            },
          }}
          onStartDay={onStartDay}
          onGoToMarket={onGoToMarket}
        />
      );

      // Manchete principal
      expect(screen.getByText('Gazeta dos Negócios')).toBeInTheDocument();
      expect(screen.getByText('Nebula Tech fecha contrato milionário com governo')).toBeInTheDocument();
      expect(screen.getByText('OmniCorp enfrenta auditoria e ações recuam')).toBeInTheDocument();

      // Fita de cotações
      expect(screen.getAllByText(/NEBU4/).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/OMNI3/).length).toBeGreaterThan(0);

      // Carteira de ações
      expect(screen.getByText('Desempenho da Sua Carteira de Ações')).toBeInTheDocument();
      expect(screen.getByText(/50 cotas/)).toBeInTheDocument();

      // Botão de Iniciar Expediente
      const startBtn = screen.getByRole('button', { name: /Iniciar Expediente/i });
      fireEvent.click(startBtn);
      expect(onStartDay).toHaveBeenCalled();

      // Botão de Ir para Mercado
      const marketBtn = screen.getByRole('button', { name: /Negociar na Bolsa & Consultorias/i });
      fireEvent.click(marketBtn);
      expect(onGoToMarket).toHaveBeenCalled();
    });
  });

  describe('4. Organism: CompetitorMarket', () => {
    it('deve listar concorrentes, permitir compra de ações e filtro por setor', () => {
      const onBuy = vi.fn();
      const onSell = vi.fn();
      const onSign = vi.fn();
      const onCancel = vi.fn();
      const onOpenNewspaper = vi.fn();

      render(
        <CompetitorMarket
          competitors={INITIAL_COMPETITORS}
          portfolio={{}}
          activeConsulting={[]}
          cash={10000}
          employees={mockEmployees}
          onBuyStock={onBuy}
          onSellStock={onSell}
          onSignConsultingContract={onSign}
          onCancelConsultingContract={onCancel}
          onOpenNewspaper={onOpenNewspaper}
        />
      );

      expect(screen.getByText(/Mercado Corporativo & Concorrentes/i)).toBeInTheDocument();
      expect(screen.getByText('Nebula Tech')).toBeInTheDocument();
      expect(screen.getByText('OmniCorp Varejo')).toBeInTheDocument();

      // Clicar em comprar ações da primeira empresa
      const buyButtons = screen.getAllByRole('button', { name: /Comprar/i });
      expect(buyButtons.length).toBeGreaterThan(0);
      fireEvent.click(buyButtons[0]);
      expect(onBuy).toHaveBeenCalled();
    });

    it('deve permitir alocar funcionário elegível na aba de consultorias', () => {
      const onSign = vi.fn();

      render(
        <CompetitorMarket
          competitors={INITIAL_COMPETITORS}
          portfolio={{}}
          activeConsulting={[]}
          cash={10000}
          employees={mockEmployees}
          onBuyStock={vi.fn()}
          onSellStock={vi.fn()}
          onSignConsultingContract={onSign}
          onCancelConsultingContract={vi.fn()}
          onOpenNewspaper={vi.fn()}
        />
      );

      // Alterna para aba de consultorias
      const consultingTabBtn = screen.getByRole('button', { name: /Consultorias Corporativas/i });
      fireEvent.click(consultingTabBtn);

      expect(screen.getByText(/Programa de Consultoria Externa B2B/i)).toBeInTheDocument();
      expect(screen.getByText(/Demandas e RFPs Abertas no Mercado/i)).toBeInTheDocument();

      // Seleciona consultor no select
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBeGreaterThan(0);

      fireEvent.change(selects[0], { target: { value: 'emp-1' } });

      const signButtons = screen.getAllByRole('button', { name: /Assinar Contrato de Consultoria/i });
      fireEvent.click(signButtons[0]);

      expect(onSign).toHaveBeenCalled();
    });
  });

  describe('5. Integração Financeira: Receita Diária de Consultoria', () => {
    it('deve creditar honorários de consultoria ao final do expediente', () => {
      const dispatchMock = vi.fn();
      const mockState = {
        game: {
          time: { hour: 18, day: 2, month: 1, year: 1, totalDays: 2 },
          workshift: { startHour: 8, endHour: 18 },
          dayPhase: 'working',
        },
        company: {
          products: [],
          condoFee: 0,
          cleaningServiceType: 'none',
        },
        employee: {
          employees: [],
        },
        finance: {
          cash: 5000,
          todayRevenue: 0,
          todayExpenses: 0,
        },
        market: {
          activeConsulting: [
            {
              id: 'c-1',
              companyId: 'comp-nebula',
              companyName: 'Nebula Tech',
              title: 'Auditoria Cloud',
              assignedEmployeeId: 'emp-1',
              assignedEmployeeName: 'Carlos Senior',
              dailyPayment: 950,
              totalDuration: 4,
              daysRemaining: 3,
              clientSatisfaction: 85,
              totalRevenueGenerated: 950,
            },
          ],
        },
      };

      processHourlyEconomy(dispatchMock, mockState as any);

      // Verifica se houve dispatch de addRevenue com honorários de R$ 950
      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'finance/addRevenue',
          payload: expect.objectContaining({
            amount: 950,
            category: 'vendas',
            description: expect.stringContaining('Honorários de Consultoria Corporativa'),
          }),
        })
      );
    });
  });
});
