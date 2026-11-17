import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer, { updateReputation } from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer from '@/Core/Redux/slices/employeeSlice';
import marketReducer, {
  bidPublicTender,
  acceptCommercialInquiry,
  rejectCommercialInquiry,
} from '@/Core/Redux/slices/marketSlice';
import {
  INITIAL_COMPETITORS,
  INITIAL_TENDERS,
  generateCommercialInquiries,
} from '@/GameEngine/Market/marketEngine';
import {
  recordIndividualProduction,
  recordIndividualSale,
  buildEmployeeDayRecords,
  resetDailyAttributions,
  processHourlyEconomy,
} from '@/GameEngine/Economy/financialEngine';
import { DayRecapModal } from '@/UI/Components/organisms/DayRecapModal';
import { CompetitorMarket } from '@/UI/Components/organisms/CompetitorMarket';
import type { DayRecapData, Employee } from '@/Shared/Types';

describe('Fluxo 16: Atribuição Diária de Produção/Vendas, Contratos Corporativos B2B e Risco de Auditoria', () => {
  beforeEach(() => {
    resetDailyAttributions();
    vi.clearAllMocks();
  });

  describe('1. Atribuição Individual de Produção e Vendas (financialEngine)', () => {
    const mockState: any = {
      employee: {
        employees: [
          {
            id: 'emp-prod',
            name: 'Carlos Marceneiro',
            role: 'auxiliar',
            department: 'Producao',
            status: 'working',
            skills: { competence: 70, loyalty: 80, drama: 10, initiative: 50 },
            salary: 2200,
          },
          {
            id: 'emp-sales',
            name: 'Fernanda Vendedora',
            role: 'assistente',
            department: 'Vendas',
            status: 'working',
            skills: { competence: 80, loyalty: 85, drama: 15, initiative: 70 },
            salary: 2500,
          },
          {
            id: 'emp-idle',
            name: 'Bruno Ocioso',
            role: 'assistente',
            department: 'Producao',
            status: 'working',
            skills: { competence: 50, loyalty: 60, drama: 40, initiative: 20 },
            salary: 2000,
          },
        ],
      },
      market: {
        activeConsulting: [],
      },
    };

    it('deve registrar unidades produzidas e vendas fechadas com nomes de clientes corporativos', () => {
      recordIndividualProduction('emp-prod', 25);
      recordIndividualSale('emp-sales', {
        clientName: 'Magazine Luiza Corporativo',
        units: 10,
        revenue: 1400,
        productName: 'Mochila Executiva Pixel',
      });

      const records = buildEmployeeDayRecords(mockState);
      expect(records).toHaveLength(3);

      const prodRecord = records.find((r) => r.employeeId === 'emp-prod');
      expect(prodRecord?.unitsProduced).toBe(25);
      expect(prodRecord?.activitySummary).toContain('Produziu 25 unidade(s)');

      const salesRecord = records.find((r) => r.employeeId === 'emp-sales');
      expect(salesRecord?.salesCount).toBe(1);
      expect(salesRecord?.salesRevenue).toBe(1400);
      expect(salesRecord?.salesClients).toHaveLength(1);
      expect(salesRecord?.salesClients[0].clientName).toBe('Magazine Luiza Corporativo');

      const idleRecord = records.find((r) => r.employeeId === 'emp-idle');
      expect(idleRecord?.unitsProduced).toBe(0);
      expect(idleRecord?.activitySummary).toContain('Ocioso(a)');
    });
  });

  describe('2. Licitações Públicas e Editais de Prefeituras (marketSlice)', () => {
    let store: any;

    beforeEach(() => {
      store = configureStore({
        reducer: {
          game: gameReducer,
          company: companyReducer,
          finance: financeReducer,
          employee: employeeReducer,
          market: marketReducer,
        },
      });
    });

    it('deve permitir disputar licitação pública e transferir para activeTenders', () => {
      const stateBefore = store.getState().market;
      expect(stateBefore.tenders.length).toBeGreaterThanOrEqual(1);

      const tenderId = stateBefore.tenders[0].id;
      store.dispatch(bidPublicTender({ tenderId }));

      const stateAfter = store.getState().market;
      expect(stateAfter.tenders.find((t: any) => t.id === tenderId)).toBeUndefined();
      expect(stateAfter.activeTenders.find((t: any) => t.id === tenderId)).toBeDefined();
      expect(stateAfter.activeTenders[0].status).toBe('active');
    });

    it('deve processar receita diária de licitações públicas no fim do expediente', () => {
      const tender = INITIAL_TENDERS[0];
      store.dispatch(bidPublicTender({ tenderId: tender.id }));

      const stateWithTender = {
        ...store.getState(),
        game: {
          ...store.getState().game,
          time: { ...store.getState().game.time, hour: store.getState().game.workshift.endHour },
        },
      };

      const dispatchSpy = vi.fn();
      processHourlyEconomy(dispatchSpy, stateWithTender as any);

      // Deve disparar addRevenue referente à licitação pública
      const tenderRevenueCalls = dispatchSpy.mock.calls.filter((call) =>
        call[0]?.payload?.description?.includes('Licitações Públicas')
      );
      expect(tenderRevenueCalls.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('3. Sondagens Comerciais e Propostas Corporativas', () => {
    it('deve gerar sondagens comerciais com informações de risco contratual e auditoria', () => {
      const inquiries = generateCommercialInquiries(1);
      expect(inquiries.length).toBeGreaterThanOrEqual(2);

      const investigatedInquiry = inquiries.find((inq) => inq.isInvestigated);
      expect(investigatedInquiry).toBeDefined();
      expect(investigatedInquiry?.investigationReason).toBeDefined();
    });

    it('deve atualizar status ao aceitar ou rejeitar propostas comerciais no Redux', () => {
      const store = configureStore({
        reducer: { market: marketReducer },
      });

      const initialInquiries = store.getState().market.commercialInquiries;
      const targetInquiry = initialInquiries[0];

      store.dispatch(acceptCommercialInquiry({ inquiryId: targetInquiry.id }));
      expect(store.getState().market.commercialInquiries.find((i: any) => i.id === targetInquiry.id)?.status).toBe('accepted');

      if (initialInquiries.length > 1) {
        const secondInquiry = initialInquiries[1];
        store.dispatch(rejectCommercialInquiry({ inquiryId: secondInquiry.id }));
        expect(store.getState().market.commercialInquiries.find((i: any) => i.id === secondInquiry.id)?.status).toBe('rejected');
      }
    });
  });

  describe('4. Governança, Compliance & Risco Corporativo', () => {
    it('todas as empresas no mercado devem possuir complianceStatus definidos', () => {
      INITIAL_COMPETITORS.forEach((comp) => {
        expect(['idonea', 'investigada', 'cancelada_publicamente']).toContain(comp.complianceStatus);
      });

      const petrosombra = INITIAL_COMPETITORS.find((c) => c.ticker === 'PSOM4');
      expect(petrosombra?.complianceStatus).toBe('investigada');
      expect(petrosombra?.scandalDescription).toBeDefined();

      const alpha = INITIAL_COMPETITORS.find((c) => c.ticker === 'ALFA3');
      expect(alpha?.complianceStatus).toBe('cancelada_publicamente');
    });

    it('companySlice deve atualizar reputação corretamente através de updateReputation', () => {
      const store = configureStore({
        reducer: { company: companyReducer },
      });

      store.dispatch(updateReputation(-15));
      expect(store.getState().company.reputation).toBe(35); // Initial is 50, 50 - 15 = 35

      store.dispatch(updateReputation(20));
      expect(store.getState().company.reputation).toBe(55);
    });
  });

  describe('5. Componente Visual DayRecapModal', () => {
    const mockRecapData: DayRecapData = {
      day: 1,
      month: 1,
      grossRevenue: 4500,
      operatingExpenses: 1200,
      netProfit: 3300,
      unitsSold: 15,
      incidentsCount: 0,
      moraleAverage: 88,
      employeeRecords: [
        {
          employeeId: 'emp-1',
          employeeName: 'Roberto Silva',
          role: 'auxiliar',
          department: 'Producao',
          unitsProduced: 20,
          salesCount: 0,
          salesRevenue: 0,
          salesClients: [],
          consultingRevenue: 0,
          activitySummary: 'Produziu 20 unidade(s) de produtos na esteira fabril.',
        },
        {
          employeeId: 'emp-2',
          employeeName: 'Juliana Costa',
          role: 'assistente',
          department: 'Vendas',
          unitsProduced: 0,
          salesCount: 3,
          salesRevenue: 2800,
          salesClients: [
            {
              clientName: 'Farmácias Pague Menos Pixel',
              units: 10,
              revenue: 1800,
              productName: 'Canecas Corporativas',
            },
          ],
          consultingRevenue: 0,
          activitySummary: 'Concluiu 3 venda(s) totalizando R$ 2.800 para clientes.',
        },
      ],
      commercialInquiries: [
        {
          id: 'inq-test-1',
          day: 1,
          clientName: 'Hospital Santa Lúcia',
          clientType: 'empresa_privada',
          productOrService: 'Lote de Brindes Hospitalares',
          quantityRequested: 30,
          offeredPricePerUnit: 150,
          totalValue: 4500,
          isInvestigated: false,
          status: 'pending',
        },
      ],
    };

    it('deve renderizar as 3 abas e permitir navegação entre Balanço, Equipe e Sondagens', () => {
      const handleAdvance = vi.fn();
      const handleAccept = vi.fn();
      const handleReject = vi.fn();

      render(
        <DayRecapModal
          isOpen={true}
          recapData={mockRecapData}
          onAdvanceDay={handleAdvance}
          onAcceptInquiry={handleAccept}
          onRejectInquiry={handleReject}
        />
      );

      expect(screen.getByText(/BALANÇO FINANCEIRO DIÁRIO/i)).toBeInTheDocument();
      expect(screen.getByText(/\+[BR]\$ 4\.500/i)).toBeInTheDocument();

      // Navega para aba Equipe
      const equipeTabButton = screen.getByText(/Atribuição por Colaborador/i);
      fireEvent.click(equipeTabButton);

      expect(screen.getByText('Roberto Silva')).toBeInTheDocument();
      expect(screen.getByText('Juliana Costa')).toBeInTheDocument();
      expect(screen.getByText(/Farmácias Pague Menos Pixel/i)).toBeInTheDocument();

      // Navega para aba Sondagens
      const sondagensTabButton = screen.getByText(/Sondagens Comerciais/i);
      fireEvent.click(sondagensTabButton);

      expect(screen.getByText('Hospital Santa Lúcia')).toBeInTheDocument();

      const acceptButton = screen.getByText(/Assinar \/ Aceitar/i);
      fireEvent.click(acceptButton);
      expect(handleAccept).toHaveBeenCalledWith(mockRecapData.commercialInquiries![0]);
    });

    it('deve exibir banner de alerta quando houver contaminação por risco corporativo', () => {
      render(
        <DayRecapModal
          isOpen={true}
          recapData={mockRecapData}
          contamination={{
            companyName: 'PetroSombra Combustíveis',
            reason: 'Auditoria externa revelou inconsistências contábeis graves.',
            reputationLost: 12,
          }}
          onAdvanceDay={vi.fn()}
        />
      );

      expect(screen.getByText(/Risco Corporativo & Auditoria Detectados!/i)).toBeInTheDocument();
      expect(screen.getByText(/PetroSombra Combustíveis/i)).toBeInTheDocument();
    });
  });

  describe('6. Componente Visual CompetitorMarket com Licitações Públicas', () => {
    const mockEmployees: Employee[] = [
      {
        id: 'emp-1',
        name: 'Roberto Silva',
        avatarSeed: 1,
        role: 'analista',
        department: 'Producao',
        salary: 3000,
        contractType: 'CLT',
        needsWorkstation: true,
        workstationId: 'desk-1',
        morale: 80,
        energy: 90,
        productivity: 85,
        skills: { competence: 75, loyalty: 80, drama: 20, initiative: 60 },
        status: 'working',
        currentThought: 'Trabalhando focado.',
        hiredAtDay: 1,
        relationshipIds: {},
      },
      {
        id: 'emp-2',
        name: 'Juliana Costa',
        avatarSeed: 2,
        role: 'assistente',
        department: 'Vendas',
        salary: 2500,
        contractType: 'CLT',
        needsWorkstation: true,
        workstationId: 'desk-2',
        morale: 85,
        energy: 95,
        productivity: 80,
        skills: { competence: 70, loyalty: 85, drama: 15, initiative: 70 },
        status: 'working',
        currentThought: 'Fechando negócios.',
        hiredAtDay: 1,
        relationshipIds: {},
      },
    ];

    it('deve renderizar a aba de Licitações Públicas e permitir disputar concorrência quando requisitos são atendidos', () => {
      const handleBid = vi.fn();

      render(
        <CompetitorMarket
          competitors={INITIAL_COMPETITORS}
          portfolio={{}}
          activeConsulting={[]}
          cash={10000}
          employees={mockEmployees}
          tenders={INITIAL_TENDERS}
          activeTenders={[]}
          companyReputation={50}
          onBuyStock={vi.fn()}
          onSellStock={vi.fn()}
          onSignConsultingContract={vi.fn()}
          onCancelConsultingContract={vi.fn()}
          onBidPublicTender={handleBid}
          onCancelPublicTender={vi.fn()}
          onOpenNewspaper={vi.fn()}
        />
      );

      // Clica na aba Licitações Públicas
      const licitacoesTab = screen.getByRole('button', { name: /Licitações Públicas/i });
      fireEvent.click(licitacoesTab);

      expect(screen.getByText(/Portal de Licitações & Editais Públicos/i)).toBeInTheDocument();
      expect(screen.getByText('Secretaria Municipal de Educação')).toBeInTheDocument();

      // Edital da Secretaria Municipal de Educação exige 30 de reputação e 2 colaboradores (ambos atendidos)
      const bidButtons = screen.getAllByText(/Disputar e Assinar Licitação/i);
      expect(bidButtons.length).toBeGreaterThanOrEqual(1);

      fireEvent.click(bidButtons[0]);
      expect(handleBid).toHaveBeenCalled();
    });
  });
});
