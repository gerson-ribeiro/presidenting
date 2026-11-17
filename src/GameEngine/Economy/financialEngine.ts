import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { addRevenue, addExpense, payMonthlyRent, payLoanInstallment, resetDailyCounters } from '@/Core/Redux/slices/financeSlice';
import {
  recordSale,
  produceStock,
  addXP,
  updateReputation,
  consumeRawMaterials,
  creditPresidentPersonalCash,
  tickMarketingDay,
  updateQuestProgress,
  addPatentRoyaltiesEarned,
  advancePatentResearchDay,
  settleBranchesDay,
} from '@/Core/Redux/slices/companySlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';
import { updateEmployeeMorale, applyTeamWideEffects } from '@/Core/Redux/slices/employeeSlice';
import { setDayContamination, addTakeoverProfitEarned } from '@/Core/Redux/slices/marketSlice';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { OUTSOURCED_CLEANING_MONTHLY_COST } from '@/Shared/Constants/officeCatalog';
import { IT_SERVICE_CATALOG } from '@/Shared/Constants/itServiceCatalog';
import { getTodayRealDateString } from '@/Shared/Constants/questsCatalog';
import { BRANCH_FOCUS_METADATA } from '@/Shared/Constants/branchCatalog';
import {
  calculateBranchDailyPerformance,
  calculateBranchesSalesDemandMultiplier,
  getRegionById,
  type BranchDailyPerformanceResult,
} from '@/GameEngine/Branches/branchEngine';
import type { BranchDayRecord, EmployeeDayRecord, EmployeeSaleRecord, CompetitorCompany } from '@/Shared/Types';

export const CORPORATE_CLIENTS: string[] = [
  'Farmácias Pague Menos Pixel',
  'Magazine Luiza Corporativo',
  'Rede Drogarias Saúde Total',
  'Supermercados Estrela',
  'Hospital Santa Lúcia',
  'Distribuidora Bandeirantes',
];

interface EmployeeDailyAccumulator {
  unitsProduced: number;
  salesCount: number;
  salesRevenue: number;
  salesClients: EmployeeSaleRecord[];
}

let dailyEmployeeAttributions: Record<string, EmployeeDailyAccumulator> = {};

export const resetDailyAttributions = () => {
  dailyEmployeeAttributions = {};
};

export const recordIndividualProduction = (employeeId: string, units: number) => {
  if (!dailyEmployeeAttributions[employeeId]) {
    dailyEmployeeAttributions[employeeId] = {
      unitsProduced: 0,
      salesCount: 0,
      salesRevenue: 0,
      salesClients: [],
    };
  }
  dailyEmployeeAttributions[employeeId].unitsProduced += units;
};

export const recordIndividualSale = (employeeId: string, sale: EmployeeSaleRecord) => {
  if (!dailyEmployeeAttributions[employeeId]) {
    dailyEmployeeAttributions[employeeId] = {
      unitsProduced: 0,
      salesCount: 0,
      salesRevenue: 0,
      salesClients: [],
    };
  }
  dailyEmployeeAttributions[employeeId].salesClients.push(sale);
  dailyEmployeeAttributions[employeeId].salesRevenue += sale.revenue;
  dailyEmployeeAttributions[employeeId].salesCount += 1;
};

export const buildEmployeeDayRecords = (state: RootState): EmployeeDayRecord[] => {
  const { employee, market, company } = state;
  const activeConsulting = market?.activeConsulting || [];
  const branches = company?.branches || [];

  return employee.employees.map((emp) => {
    const record = dailyEmployeeAttributions[emp.id] || {
      unitsProduced: 0,
      salesCount: 0,
      salesRevenue: 0,
      salesClients: [],
    };

    const consultingContract = activeConsulting.find(
      (c) => c.assignedEmployeeId === emp.id
    );
    const consultingRevenue = consultingContract ? consultingContract.dailyPayment : 0;
    const managedBranch = branches.find((b) => b.managerEmployeeId === emp.id);

    let activitySummary = '';
    if (managedBranch) {
      activitySummary = `Gerenciando a unidade ${managedBranch.name} (${managedBranch.city}/${managedBranch.state}) no foco ${BRANCH_FOCUS_METADATA[managedBranch.focus].shortLabel}.`;
    } else if (consultingContract) {
      activitySummary = `Alocado(a) em consultoria corporativa na ${consultingContract.companyName} (${formatCurrency(consultingRevenue)}/dia).`;
    } else if (emp.status === 'incident') {
      activitySummary = 'Envolvido(a) em incidente/conflito no escritório durante o expediente.';
    } else if (emp.status === 'requesting_leave') {
      activitySummary = 'Em solicitação de afastamento ou licença.';
    } else if (emp.department === 'Producao') {
      if (record.unitsProduced > 0) {
        activitySummary = `Produziu ${record.unitsProduced} unidade(s) de produtos na esteira fabril.`;
      } else {
        activitySummary = 'Ocioso(a): Nenhuma produção registrada (falta de matéria-prima ou demanda pausada).';
      }
    } else if (emp.department === 'Vendas') {
      if (record.salesRevenue > 0) {
        const clientNames = Array.from(new Set(record.salesClients.map((s) => s.clientName))).join(', ');
        activitySummary = `Concluiu ${record.salesCount} venda(s) totalizando ${formatCurrency(record.salesRevenue)} para clientes: ${clientNames}.`;
      } else {
        activitySummary = 'Ocioso(a): Nenhuma venda concluída no horário comercial.';
      }
    } else {
      activitySummary = `Atividades regulares de suporte e rotinas administrativas no departamento de ${emp.department}.`;
    }

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      role: emp.role,
      department: emp.department,
      unitsProduced: record.unitsProduced,
      salesCount: record.salesCount,
      salesRevenue: record.salesRevenue,
      salesClients: record.salesClients,
      consultingRevenue,
      activitySummary,
      dailySalary: Math.round(emp.salary / 22),
    };
  });
};

export const hasBranchesSettledToday = (state: RootState, day: number): boolean => {
  const branches = state.company.branches || [];
  if (branches.length === 0) return true;
  return branches.every((b) => b.lastSettledDay === day);
};

export const processEndOfDayBranches = (
  dispatch: AppDispatch,
  state: RootState,
  rng: () => number = Math.random
): void => {
  const { company, employee, game, market } = state;
  const branches = company.branches || [];
  const { day, month, hour } = game.time;

  const unsettled = branches.filter((b) => b.lastSettledDay !== day);
  if (unsettled.length === 0) return;

  const results: BranchDailyPerformanceResult[] = [];
  let availableRawMaterials = company.rawMaterials || 0;

  unsettled.forEach((branch) => {
    const region = getRegionById(branch.regionId);
    if (!region) return;

    const manager = branch.managerEmployeeId
      ? employee.employees.find((e) => e.id === branch.managerEmployeeId) ?? null
      : null;

    const res = calculateBranchDailyPerformance({
      branch,
      region,
      manager,
      activeMacroShock: market?.activeMacroShock,
      unlockedPresidentSkills: company.unlockedPresidentSkills,
      rng,
    });

    results.push(res);

    if (res.revenue > 0) {
      dispatch(
        addRevenue({
          amount: res.revenue,
          category: 'vendas',
          description: `[Filial ${branch.city}] Receita Operacional (${BRANCH_FOCUS_METADATA[branch.focus].shortLabel})`,
          day,
          month,
        })
      );
    }

    if (res.fixedCost > 0) {
      dispatch(
        addExpense({
          amount: res.fixedCost,
          category: 'aluguel',
          description: `[Filial ${branch.city}] Aluguel & Custo Fixo Diário`,
          day,
          month,
        })
      );
    }

    if (res.incidentCost > 0 && res.incidentSummary) {
      dispatch(
        addExpense({
          amount: res.incidentCost,
          category: 'outros',
          description: `[Filial ${branch.city}] Incidente Operacional: ${res.incidentSummary}`,
          day,
          month,
        })
      );
      dispatch(
        addNotification({
          time: { day, hour },
          title: `⚠️ Caos na ${branch.name}`,
          message: `${res.incidentSummary} Prejuízo extraordinário de ${formatCurrency(res.incidentCost)}.`,
          type: 'danger',
        })
      );
    }

    if (branch.focus === 'producao' && res.extraProductionUnits > 0 && company.products.length > 0 && availableRawMaterials > 0) {
      const targetProduct = company.products[0];
      const unitsToProduce = Math.min(res.extraProductionUnits, availableRawMaterials);
      if (unitsToProduce > 0) {
        availableRawMaterials -= unitsToProduce;
        dispatch(consumeRawMaterials({ units: unitsToProduce }));
        dispatch(produceStock({ productId: targetProduct.id, quantity: unitsToProduce }));
      }
    }

    if (branch.focus === 'pd_suporte' && res.pdResearchBoost > 0) {
      if (company.activeResearchId) {
        dispatch(advancePatentResearchDay());
      } else if ((branch.daysOpen + 1) % 3 === 0) {
        dispatch(updateReputation(1));
      }
    }
  });

  if (results.length > 0) {
    dispatch(settleBranchesDay({ day, results }));
  }
};

export const buildBranchDayRecords = (state: RootState): BranchDayRecord[] => {
  const { company, employee } = state;
  const branches = company.branches || [];
  return branches.map((branch) => {
    const manager = branch.managerEmployeeId
      ? employee.employees.find((e) => e.id === branch.managerEmployeeId)
      : null;
    const fixedCost = branch.dailyFixedCost;
    const incidentCost = Math.max(0, branch.lastDayExpense - fixedCost);
    return {
      branchId: branch.id,
      branchName: branch.name,
      city: branch.city,
      state: branch.state,
      focus: branch.focus,
      managerName: manager ? manager.name : null,
      revenue: branch.lastDayRevenue,
      fixedCost,
      incidentCost,
      netProfit: branch.lastDayProfit,
      efficiencyPct: branch.lastDayEfficiency,
      chaosLevel: branch.chaosLevel,
      status: branch.status,
      incidentSummary: branch.lastIncidentSummary,
    };
  });
};

export const hasSalariesPaidToday = (state: RootState): boolean => {
  const today = state.game?.time?.day ?? 1;
  return Boolean(
    state.finance?.history?.some(
      (h) => h.day === today && h.category === 'salarios' && h.description?.includes('Diária Salarial CLT')
    )
  );
};

export const processEndOfDaySalariesAndTaxes = (dispatch: AppDispatch, state: RootState) => {
  const { game, company, employee, finance } = state;
  const day = game?.time?.day ?? 1;
  const hour = game?.time?.hour ?? 18;
  const month = game?.time?.month ?? 1;

  // 1. Pagamento Diário de Salários CLT (Garantir idempotência contra cobrança dupla)
  const salariesAlreadyPaid = hasSalariesPaidToday(state);
  const employees = employee?.employees || [];
  if (!salariesAlreadyPaid && employees.length > 0) {
    const dailySalaries = employees.reduce(
      (acc, e) => acc + Math.round((e.salary || 0) / 22),
      0
    );
    if (dailySalaries > 0) {
      const isLatePayment = (finance?.cash || 0) < dailySalaries;
      dispatch(
        addExpense({
          amount: dailySalaries,
          category: 'salarios',
          description: `Diária Salarial CLT (${employees.length} colaboradores)`,
          day,
          month,
        })
      );
      if (isLatePayment) {
        dispatch(applyTeamWideEffects({ moraleDelta: -15 }));
        dispatch(
          addNotification({
            time: { day, hour },
            title: '⚠️ SALÁRIO EM ATRASO: CAIXA NEGATIVO!',
            message: `O caixa da empresa não cobria as diárias integrais (${formatCurrency(dailySalaries)}). A equipe recebeu no vermelho e perdeu 15 pontos de moral!`,
            type: 'danger',
          })
        );
      } else {
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Diária Salarial Paga',
            message: `Total de ${formatCurrency(dailySalaries)} pago aos colaboradores pelas atividades de hoje.`,
            type: 'info',
          })
        );
      }
    }
  }

  // 2. Cobrança Diária de Tributos Governamentais (se ainda não debitada hoje)
  const alreadyTaxesPaid = Boolean(
    finance?.history?.some(
      (h) => h.day === day && h.category === 'outros' && h.description?.includes('Tributos Federais e Taxas Governamentais')
    )
  );
  let effectiveTaxRate = game?.taxRate ?? 0.06;
  if (company?.unlockedPresidentSkills?.includes('skill_contabilidade_esperta')) {
    effectiveTaxRate = Math.max(0.01, effectiveTaxRate - 0.02);
  }
  const todayRevenue = finance?.todayRevenue || 0;
  if (!alreadyTaxesPaid && todayRevenue > 0 && effectiveTaxRate > 0) {
    const dailyGovernmentTax = Math.round(todayRevenue * effectiveTaxRate * 100) / 100;
    if (dailyGovernmentTax > 0) {
      dispatch(
        addExpense({
          amount: dailyGovernmentTax,
          category: 'outros',
          description: `Tributos Federais e Taxas Governamentais (${(effectiveTaxRate * 100).toFixed(0)}% s/ faturamento)`,
          day,
          month,
        })
      );
      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Tributos Governamentais Recolhidos',
          message: `A Fazenda Pública recolheu ${formatCurrency(dailyGovernmentTax)} (${(effectiveTaxRate * 100).toFixed(0)}%) sobre as receitas faturadas no dia.`,
          type: 'info',
        })
      );
    }
  }

  // 3. Pagamento Diário do Pró-Labore do Presidente (se ainda não debitado hoje)
  const alreadyProLaborePaid = Boolean(
    finance?.history?.some(
      (h) => h.day === day && h.category === 'salarios' && h.description?.includes('Pró-Labore Executivo')
    )
  );
  const proLaboreMonthly = company?.president?.proLaboreMonthly || 0;
  const dailyProLabore = Math.round(proLaboreMonthly / 22);
  if (!alreadyProLaborePaid && dailyProLabore > 0) {
    dispatch(
      addExpense({
        amount: dailyProLabore,
        category: 'salarios',
        description: company?.president?.name
          ? `Pró-Labore Executivo (${company.president.name})`
          : 'Pró-Labore Executivo',
        day,
        month,
      })
    );
    dispatch(creditPresidentPersonalCash(dailyProLabore));
  }
};

export const processHourlyEconomy = (dispatch: AppDispatch, state: RootState) => {
  const { game, company, employee } = state;
  const { hour, day, month } = game.time;

  // Choque Macroeconômico Ativo
  const activeShock = (state as any).market?.activeMacroShock;
  const shockProdMultiplier = (activeShock && activeShock.daysRemaining > 0 && activeShock.effects?.productionMultiplier)
    ? activeShock.effects.productionMultiplier
    : 1.0;

  const branchManagerIds = new Set(
    (company.branches || []).map((b) => b.managerEmployeeId).filter((id): id is string => Boolean(id))
  );

  // 1. Simulação de Produção por colaboradores de Produção / Tecnologia (Sede)
  const productionWorkers = employee.employees.filter(
    (e) =>
      !branchManagerIds.has(e.id) &&
      (e.department === 'Producao' || e.department === 'TI' || e.delegatedRole === 'production_supervisor') &&
      e.status === 'working'
  );

  if (productionWorkers.length > 0) {
    company.products.forEach((product) => {
      const rawNeededPerUnit = product.rawMaterialsPerUnit || (product.difficulty === 'facil' ? 1 : product.difficulty === 'medio' ? 2 : 4);
      const rawPotential = Math.round(
        productionWorkers.reduce((acc, w) => {
          const taskBoost = w.dailyTask === 'focus_productivity' ? 1.35 : 1.0;
          return acc + ((w.productivity * taskBoost) / 100);
        }, 0) * (product.difficulty === 'facil' ? 3 : product.difficulty === 'medio' ? 1.5 : 0.5)
      );
      const potentialUnits = Math.round(rawPotential * shockProdMultiplier);

      const maxUnitsByMaterials = Math.floor((company.rawMaterials || 0) / rawNeededPerUnit);
      const productionUnits = Math.min(potentialUnits, maxUnitsByMaterials);

      if (productionUnits > 0) {
        const rawConsumed = productionUnits * rawNeededPerUnit;
        dispatch(consumeRawMaterials({ units: rawConsumed }));
        dispatch(produceStock({ productId: product.id, quantity: productionUnits }));

        // Atribuição individual para cada colaborador de produção
        const unitsPerWorker = Math.floor(productionUnits / productionWorkers.length);
        const remainder = productionUnits % productionWorkers.length;
        productionWorkers.forEach((w, idx) => {
          const assigned = unitsPerWorker + (idx < remainder ? 1 : 0);
          recordIndividualProduction(w.id, assigned);
        });
      } else if (potentialUnits > 0 && (company.rawMaterials || 0) < rawNeededPerUnit && hour === 10) {
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Falta de Matéria-Prima',
            message: `A produção de ${product.name} parou por falta de insumos. Adquira matéria-prima de um fornecedor!`,
            type: 'warning',
          })
        );
      }
    });
  }

  // 2. Simulação de Vendas no Mercado (Horário Comercial)
  if (hour >= 9 && hour <= game.workshift.endHour) {
    const salesWorkers = employee.employees.filter(
      (e) =>
        !branchManagerIds.has(e.id) &&
        (e.department === 'Vendas' || e.delegatedRole === 'pricing_manager') &&
        e.status === 'working'
    );
    const mktBoost = company.activeMarketingCampaign?.salesBoostPercent || 0;
    const oratoriaBoost = company.unlockedPresidentSkills?.includes('skill_oratoria_vendas') ? 20 : 0;
    const mktMultiplier = 1 + (mktBoost + oratoriaBoost) / 100;

    const baseSalesMultiplier = 1 + (salesWorkers.reduce((acc, w) => {
      const taskBoost = w.dailyTask === 'focus_sales' ? 1.4 : 1.0;
      return acc + ((w.productivity * taskBoost) / 100);
    }, 0) * 0.5);

    const mergedCount = (state as any).market?.competitors?.filter((c: any) => c.takeoverStatus === 'merged').length || 0;
    const mergeMultiplier = 1 + (mergedCount * 0.3); // +30% demanda comercial por empresa incorporada via M&A
    const shockSalesMultiplier = (activeShock && activeShock.daysRemaining > 0 && activeShock.effects?.salesDemandMultiplier)
      ? activeShock.effects.salesDemandMultiplier
      : 1.0;
    const difficultyMultiplier = (state as any).game?.difficulty === 'musk_must_die' ? 0.6 : 1.0;
    const branchSalesMultiplier = calculateBranchesSalesDemandMultiplier(company.branches || []);
    const salesMultiplier =
      baseSalesMultiplier *
      mktMultiplier *
      mergeMultiplier *
      shockSalesMultiplier *
      difficultyMultiplier *
      branchSalesMultiplier;

    company.products.forEach((product) => {
      if (product.stock > 0) {
        // Sensibilidade de preço: proporção entre o preço atual e o custo de fabricação
        const defaultBasePrice = product.difficulty === 'facil' ? 18.0 : product.difficulty === 'medio' ? 140.0 : 1100.0;
        const priceRatio = product.salePrice / defaultBasePrice;
        const priceElasticity = priceRatio > 2.0
          ? Math.max(0, 1 - (priceRatio - 2.0) * 1.5)
          : Math.max(0.1, Math.min(2.5, 1 / (priceRatio || 1)));

        const baseDemand = Math.floor(Math.random() * (product.demandRate / 4));
        const demand = Math.min(product.stock, Math.max(0, Math.round(baseDemand * salesMultiplier * priceElasticity)));

        if (demand > 0) {
          const totalRevenue = demand * product.salePrice;
          dispatch(recordSale({ productId: product.id, quantity: demand }));
          dispatch(
            addRevenue({
              amount: totalRevenue,
              category: 'vendas',
              description: `${demand}x ${product.name}`,
              day,
              month,
            })
          );
          dispatch(addXP(1));
          dispatch(updateQuestProgress({ questId: 'ms_primeira_venda', increment: demand }));
          dispatch(updateQuestProgress({ questId: `daily_sales_${getTodayRealDateString()}`, increment: demand }));

          // Atribuição individual para vendedor ativo
          if (salesWorkers.length > 0) {
            const seller = salesWorkers[Math.floor(Math.random() * salesWorkers.length)];
            const clientName = CORPORATE_CLIENTS[Math.floor(Math.random() * CORPORATE_CLIENTS.length)];
            recordIndividualSale(seller.id, {
              clientName,
              units: demand,
              revenue: totalRevenue,
              productName: product.name,
            });
          }
        }
      }
    });
  }

  // 3. Fim do expediente: Fechamento do dia, encargos, licitações e compliance
  if (hour === game.workshift.endHour) {
    dispatch(resetDailyCounters());

    // Pagamento de Diárias, Encargos Tributários e Pró-Labore
    processEndOfDaySalariesAndTaxes(dispatch, state);

    // Fechamento diário das Filiais Regionais (idempotente por dia)
    processEndOfDayBranches(dispatch, state);

    // Recebimento de Honorários de Consultoria Corporativa
    const activeConsulting = (state as any).market?.activeConsulting;
    if (activeConsulting && activeConsulting.length > 0) {
      const consultingRevenue = activeConsulting.reduce(
        (acc: number, c: any) => acc + c.dailyPayment,
        0
      );
      if (consultingRevenue > 0) {
        dispatch(
          addRevenue({
            amount: consultingRevenue,
            category: 'vendas',
            description: `Honorários de Consultoria Corporativa (${activeConsulting.length} contratos ativos)`,
            day,
            month,
          })
        );
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Honorários de Consultoria Recebidos',
            message: `Sua empresa recebeu ${formatCurrency(consultingRevenue)} por serviços de consultoria técnica prestados a parceiros corporativos.`,
            type: 'success',
          })
        );
      }
    }

    // Recebimento de Licitações Públicas e Contratos Administrativos Ativos
    const activeTenders = (state as any).market?.activeTenders;
    if (activeTenders && activeTenders.length > 0) {
      const tenderRevenue = activeTenders.reduce(
        (acc: number, t: any) => acc + (t.dailyRevenue || 0),
        0
      );
      if (tenderRevenue > 0) {
        dispatch(
          addRevenue({
            amount: tenderRevenue,
            category: 'vendas',
            description: `Receita Diária de Licitações Públicas (${activeTenders.length} contratos em execução)`,
            day,
            month,
          })
        );
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Receita de Licitação Pública Creditada',
            message: `Sua empresa recebeu ${formatCurrency(tenderRevenue)} por contratos públicos administrativos em execução.`,
            type: 'success',
          })
        );
      }
    }

    // Recebimento de Royalties Diários de Patentes Industriais Registradas no INPI
    const registeredPatents = company.patents?.filter((p) => p.status === 'registered_inpi') || [];
    if (registeredPatents.length > 0) {
      const royaltiesRevenue = registeredPatents.reduce(
        (acc, p) => acc + (p.dailyRoyaltiesRevenue || 0),
        0
      );
      if (royaltiesRevenue > 0) {
        dispatch(
          addRevenue({
            amount: royaltiesRevenue,
            category: 'vendas',
            description: `Royalties de Licenciamento de Patentes no INPI (${registeredPatents.length} patentes ativas)`,
            day,
            month,
          })
        );
        dispatch(addPatentRoyaltiesEarned(royaltiesRevenue));
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Royalties de Patentes Creditados',
            message: `Sua empresa recebeu ${formatCurrency(royaltiesRevenue)} em royalties pelo licenciamento industrial de patentes no INPI.`,
            type: 'success',
          })
        );
      }
    }

    // Recebimento de Lucros Diários de Subsidiárias Controladas (Holding M&A)
    const controlledSubsidiaries = (state as any).market?.competitors?.filter(
      (c: any) => c.takeoverStatus === 'subsidiary'
    ) || [];
    if (controlledSubsidiaries.length > 0) {
      const subsidiaryProfits = controlledSubsidiaries.reduce(
        (acc: number, c: any) => acc + (c.subsidiaryProfitDaily || 0),
        0
      );
      if (subsidiaryProfits > 0) {
        dispatch(
          addRevenue({
            amount: subsidiaryProfits,
            category: 'vendas',
            description: `Lucro Diário de Subsidiárias Controladas (Holding M&A: ${controlledSubsidiaries.length} empresas)`,
            day,
            month,
          })
        );
        dispatch(addTakeoverProfitEarned(subsidiaryProfits));
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Lucro de Subsidiárias Creditado',
            message: `Sua holding corporativa faturou ${formatCurrency(subsidiaryProfits)} pelo resultado operacional de ${controlledSubsidiaries.length} subsidiárias controladas.`,
            type: 'success',
          })
        );
      }
    }

    // Impacto do Choque Macroeconômico no fim do expediente
    if (activeShock && activeShock.daysRemaining > 0) {
      if (activeShock.effects?.dailyOverheadCost && activeShock.effects.dailyOverheadCost > 0) {
        dispatch(
          addExpense({
            amount: activeShock.effects.dailyOverheadCost,
            category: 'outros',
            description: `Despesa de Crise: ${activeShock.title}`,
            day,
            month,
          })
        );
      }
      if (activeShock.effects?.employeeMoraleDeltaPerDay && activeShock.effects.employeeMoraleDeltaPerDay !== 0) {
        dispatch(applyTeamWideEffects({ moraleDelta: activeShock.effects.employeeMoraleDeltaPerDay }));
      }
    }

    // Checagem de Risco Reputacional & Auditoria em Consultorias Ativas
    const competitors: CompetitorCompany[] = (state as any).market?.competitors || [];
    if (activeConsulting && activeConsulting.length > 0) {
      const problematicContract = activeConsulting.find((c: any) => {
        const comp = competitors.find((cmp) => cmp.id === c.companyId);
        return comp && (comp.complianceStatus === 'investigada' || comp.complianceStatus === 'cancelada_publicamente');
      });

      if (problematicContract) {
        const comp = competitors.find((cmp) => cmp.id === problematicContract.companyId);
        // Risco de 30% de contaminação por crise/auditoria da parceira
        const triggersContamination = Math.random() < 0.30;
        if (triggersContamination) {
          dispatch(updateReputation(-12));
          employee.employees.forEach((emp) => {
            dispatch(updateEmployeeMorale({ employeeId: emp.id, delta: -12 }));
          });

          const reason = comp?.scandalDescription || 'Auditoria fiscal externa identificou inconsistências financeiras graves na parceira!';
          dispatch(
            setDayContamination({
              companyName: problematicContract.companyName,
              reason,
              reputationLost: 12,
            })
          );
          dispatch(
            addNotification({
              time: { day, hour },
              title: '🚨 CRISE DE RISCO CORPORATIVO & AUDITORIA',
              message: `A imprensa de negócios noticiou a atuação da sua empresa para a ${problematicContract.companyName}, que enfrenta severa crise e auditoria fiscal! Reputação caiu em 12 pontos e a equipe perdeu moral.`,
              type: 'danger',
            })
          );
        }
      }
    }

    // Primeiro dia do mês: Cobrança de Aluguel, Condomínio e Parcela do Empréstimo
    if (day === 1) {
      dispatch(payMonthlyRent({ day, month }));
      dispatch(payLoanInstallment({ day, month }));

      if (company.condoFee && company.condoFee > 0) {
        dispatch(
          addExpense({
            amount: company.condoFee,
            category: 'aluguel',
            description: `Taxa de Condomínio Predial (${company.officeBuilding?.name || 'Sede'})`,
            day,
            month,
          })
        );
      }

      if (company.cleaningServiceType === 'outsourced') {
        dispatch(
          addExpense({
            amount: OUTSOURCED_CLEANING_MONTHLY_COST,
            category: 'fornecedores',
            description: 'Mensalidade de Serviços Terceirizados de Limpeza Predial',
            day,
            month,
          })
        );
      }

      if (company.itSupportService === 'outsourced') {
        const itOption = IT_SERVICE_CATALOG.find((o) => o.id === company.itSupportOptionId) || IT_SERVICE_CATALOG[0];
        dispatch(
          addExpense({
            amount: itOption.monthlyCost,
            category: 'fornecedores',
            description: `Mensalidade Suporte TI: ${itOption.providerName} (${itOption.name})`,
            day,
            month,
          })
        );
      }

      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Vencimentos Mensais Debitados',
          message: `Aluguel (${formatCurrency(state.finance.monthlyRent)}), condomínio (${formatCurrency(company.condoFee || 0)}) e empréstimo (${formatCurrency(state.finance.bankLoan.monthlyInstallment)}) foram debitados.`,
          type: 'warning',
        })
      );
    }

    // Avanço do prazo da Campanha de Marketing ativa
    dispatch(tickMarketingDay());

    // Atualização de Missões de Fechamento de Dia
    dispatch(updateQuestProgress({ questId: 'ms_fechar_expediente', setCount: 1 }));
    const workstations = company.workstations || [];
    const allWorkstationsOperative = workstations.length > 0 && workstations.every((w) => !w.isBroken);
    if (allWorkstationsOperative) {
      dispatch(updateQuestProgress({ questId: `daily_maintenance_${getTodayRealDateString()}`, setCount: 1 }));
    }
  }
};
