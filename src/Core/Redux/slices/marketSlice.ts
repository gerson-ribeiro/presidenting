import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  MarketState,
  ActiveConsultingContract,
  PublicTender,
  CorporateEspionageReport,
  MacroeconomicShock,
} from '@/Shared/Types';
import {
  createInitialMarketState,
  generateDailyMarketUpdate,
  generateCommercialInquiries,
  rollDailyMacroShock,
} from '@/GameEngine/Market/marketEngine';

const initialState: MarketState = createInitialMarketState();

export const marketSlice = createSlice({
  name: 'market',
  initialState,
  reducers: {
    buyStock: (
      state,
      action: PayloadAction<{ companyId: string; shares: number; price: number }>
    ) => {
      const { companyId, shares, price } = action.payload;
      if (shares <= 0) return;

      const current = state.portfolio[companyId];
      if (current) {
        const totalShares = current.sharesCount + shares;
        const totalInvested = current.totalInvested + shares * price;
        state.portfolio[companyId] = {
          companyId,
          sharesCount: totalShares,
          totalInvested,
          averagePrice: Math.round((totalInvested / totalShares) * 100) / 100,
        };
      } else {
        state.portfolio[companyId] = {
          companyId,
          sharesCount: shares,
          totalInvested: shares * price,
          averagePrice: price,
        };
      }
    },

    sellStock: (
      state,
      action: PayloadAction<{ companyId: string; shares: number; price: number }>
    ) => {
      const { companyId, shares } = action.payload;
      const current = state.portfolio[companyId];
      if (!current || shares <= 0) return;

      const sharesToSell = Math.min(shares, current.sharesCount);
      const remainingShares = current.sharesCount - sharesToSell;

      if (remainingShares === 0) {
        delete state.portfolio[companyId];
      } else {
        const proportionLeft = remainingShares / current.sharesCount;
        state.portfolio[companyId] = {
          ...current,
          sharesCount: remainingShares,
          totalInvested: Math.round(current.totalInvested * proportionLeft * 100) / 100,
        };
      }
    },

    signConsultingContract: (
      state,
      action: PayloadAction<{
        companyId: string;
        employeeId: string;
        employeeName: string;
      }>
    ) => {
      const { companyId, employeeId, employeeName } = action.payload;
      const company = state.competitors.find((c) => c.id === companyId);
      if (!company || !company.consultingDemand) return;

      const demand = company.consultingDemand;
      const contract: ActiveConsultingContract = {
        id: `contract-${Date.now()}-${companyId}`,
        companyId: company.id,
        companyName: company.name,
        title: demand.title,
        assignedEmployeeId: employeeId,
        assignedEmployeeName: employeeName,
        dailyPayment: demand.dailyPayment,
        totalDuration: demand.durationDays,
        daysRemaining: demand.durationDays,
        clientSatisfaction: 85,
        totalRevenueGenerated: 0,
      };

      state.activeConsulting.push(contract);
      company.consultingDemand = null;
    },

    cancelConsultingContract: (state, action: PayloadAction<{ contractId: string }>) => {
      state.activeConsulting = state.activeConsulting.filter(
        (c) => c.id !== action.payload.contractId
      );
    },

    bidPublicTender: (state, action: PayloadAction<{ tenderId: string }>) => {
      const tender = state.tenders.find((t) => t.id === action.payload.tenderId);
      if (!tender) return;

      state.tenders = state.tenders.filter((t) => t.id !== action.payload.tenderId);
      state.activeTenders.push({
        ...tender,
        status: 'active',
        daysRemaining: tender.durationDays,
      });
    },

    cancelPublicTender: (state, action: PayloadAction<{ tenderId: string }>) => {
      state.activeTenders = state.activeTenders.filter(
        (t) => t.id !== action.payload.tenderId
      );
    },

    acceptCommercialInquiry: (state, action: PayloadAction<{ inquiryId: string }>) => {
      const inquiry = state.commercialInquiries.find((i) => i.id === action.payload.inquiryId);
      if (inquiry) {
        inquiry.status = 'accepted';
      }
    },

    rejectCommercialInquiry: (state, action: PayloadAction<{ inquiryId: string }>) => {
      const inquiry = state.commercialInquiries.find((i) => i.id === action.payload.inquiryId);
      if (inquiry) {
        inquiry.status = 'rejected';
      }
    },

    setDayContamination: (
      state,
      action: PayloadAction<{
        companyName: string;
        reason: string;
        reputationLost: number;
      } | null>
    ) => {
      state.lastDayContamination = action.payload;
    },

    takeoverAsSubsidiary: (
      state,
      action: PayloadAction<{ companyId: string; appointedLeaderId?: string | null }>
    ) => {
      const comp = state.competitors.find((c) => c.id === action.payload.companyId);
      if (comp) {
        comp.takeoverStatus = 'subsidiary';
        comp.appointedLeaderId = action.payload.appointedLeaderId || null;
      }
    },

    mergeCompetitor: (state, action: PayloadAction<{ companyId: string }>) => {
      const comp = state.competitors.find((c) => c.id === action.payload.companyId);
      if (comp) {
        comp.takeoverStatus = 'merged';
      }
    },

    liquidateCompetitorAssets: (state, action: PayloadAction<{ companyId: string }>) => {
      const comp = state.competitors.find((c) => c.id === action.payload.companyId);
      if (comp) {
        comp.takeoverStatus = 'liquidated';
      }
      delete state.portfolio[action.payload.companyId];
    },

    addTakeoverProfitEarned: (state, action: PayloadAction<number>) => {
      state.totalTakeoverProfitsEarned = (state.totalTakeoverProfitsEarned || 0) + action.payload;
    },

    buyEspionageReport: (state, action: PayloadAction<CorporateEspionageReport>) => {
      if (!state.espionageReports) {
        state.espionageReports = [];
      }
      state.espionageReports.unshift(action.payload);
    },

    triggerMacroShock: (state, action: PayloadAction<MacroeconomicShock>) => {
      state.activeMacroShock = action.payload;
      if (!state.macroShocksHistory) state.macroShocksHistory = [];
      if (!state.macroShocksHistory.includes(action.payload.id)) {
        state.macroShocksHistory.push(action.payload.id);
      }
    },

    advanceMacroShockDay: (state) => {
      if (state.activeMacroShock) {
        const remaining = state.activeMacroShock.daysRemaining - 1;
        if (remaining <= 0) {
          state.activeMacroShock = null;
        } else {
          state.activeMacroShock.daysRemaining = remaining;
        }
      }
    },

    clearMacroShock: (state) => {
      state.activeMacroShock = null;
    },

    processDailyMarket: (state, action: PayloadAction<{ day: number }>) => {
      const { day } = action.payload;

      // Avança ou sorteia choque macroeconômico diário
      if (state.activeMacroShock) {
        const remaining = state.activeMacroShock.daysRemaining - 1;
        if (remaining <= 0) {
          state.activeMacroShock = null;
        } else {
          state.activeMacroShock.daysRemaining = remaining;
        }
      } else {
        const newShock = rollDailyMacroShock(day, null, state.macroShocksHistory || []);
        if (newShock) {
          state.activeMacroShock = newShock;
          if (!state.macroShocksHistory) state.macroShocksHistory = [];
          if (!state.macroShocksHistory.includes(newShock.id)) {
            state.macroShocksHistory.push(newShock.id);
          }
        }
      }

      const update = generateDailyMarketUpdate(state, day);
      state.competitors = update.updatedCompetitors;
      state.todayNews = update.todayNews;

      // Avança contratos de consultoria
      const remainingContracts: ActiveConsultingContract[] = [];
      state.activeConsulting.forEach((contract) => {
        const daysLeft = contract.daysRemaining - 1;
        const rev = contract.totalRevenueGenerated + contract.dailyPayment;
        if (daysLeft > 0) {
          remainingContracts.push({
            ...contract,
            daysRemaining: daysLeft,
            totalRevenueGenerated: rev,
          });
        }
      });
      state.activeConsulting = remainingContracts;

      // Avança licitações públicas
      const remainingTenders: PublicTender[] = [];
      state.activeTenders.forEach((tender) => {
        const daysLeft = tender.daysRemaining - 1;
        if (daysLeft > 0) {
          remainingTenders.push({
            ...tender,
            daysRemaining: daysLeft,
          });
        }
      });
      state.activeTenders = remainingTenders;

      // Atualiza sondagens comerciais recebidas
      state.commercialInquiries = generateCommercialInquiries(day);
      state.lastDayContamination = null;

      state.hasReadNewspaperToday = false;
      state.isNewspaperModalOpen = true;
    },

    openNewspaperModal: (state) => {
      state.isNewspaperModalOpen = true;
    },

    closeNewspaperModal: (state) => {
      state.isNewspaperModalOpen = false;
      state.hasReadNewspaperToday = true;
    },

    markNewspaperAsRead: (state) => {
      state.hasReadNewspaperToday = true;
    },

    loadMarketState: (_state, action: PayloadAction<MarketState>) => {
      const initial = createInitialMarketState();
      if (!action.payload) return initial;
      return {
        ...initial,
        ...action.payload,
        activeMacroShock: action.payload.activeMacroShock || null,
        macroShocksHistory: action.payload.macroShocksHistory || [],
        totalTakeoverProfitsEarned: action.payload.totalTakeoverProfitsEarned || 0,
        espionageReports: action.payload.espionageReports || [],
        tenders: action.payload.tenders && action.payload.tenders.length > 0 ? action.payload.tenders : initial.tenders,
        activeTenders: action.payload.activeTenders || [],
        commercialInquiries: action.payload.commercialInquiries && action.payload.commercialInquiries.length > 0 ? action.payload.commercialInquiries : initial.commercialInquiries,
      };
    },
  },
});

export const {
  buyStock,
  sellStock,
  signConsultingContract,
  cancelConsultingContract,
  bidPublicTender,
  cancelPublicTender,
  acceptCommercialInquiry,
  rejectCommercialInquiry,
  setDayContamination,
  takeoverAsSubsidiary,
  mergeCompetitor,
  liquidateCompetitorAssets,
  addTakeoverProfitEarned,
  buyEspionageReport,
  triggerMacroShock,
  advanceMacroShockDay,
  clearMacroShock,
  processDailyMarket,
  openNewspaperModal,
  closeNewspaperModal,
  markNewspaperAsRead,
  loadMarketState,
} = marketSlice.actions;

export default marketSlice.reducer;
