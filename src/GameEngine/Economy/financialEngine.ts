import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { addRevenue, addExpense, payMonthlyRent, payLoanInstallment, resetDailyCounters } from '@/Core/Redux/slices/financeSlice';
import { recordSale, produceStock, addXP } from '@/Core/Redux/slices/companySlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { OUTSOURCED_CLEANING_MONTHLY_COST } from '@/Shared/Constants/officeCatalog';

export const processHourlyEconomy = (dispatch: AppDispatch, state: RootState) => {
  const { game, company, employee } = state;
  const { hour, day, month } = game.time;

  // 1. Simulação de Produção por colaboradores de Produção
  const productionWorkers = employee.employees.filter(
    (e) => e.department === 'Producao' && e.status === 'working'
  );

  if (productionWorkers.length > 0) {
    company.products.forEach((product) => {
      // Produz proporcionalmente à produtividade da equipe
      const productionUnits = Math.round(
        productionWorkers.reduce((acc, w) => acc + (w.productivity / 100), 0) * (product.difficulty === 'facil' ? 4 : product.difficulty === 'medio' ? 2 : 0.5)
      );

      if (productionUnits > 0) {
        const materialCost = productionUnits * product.productionCost;
        // Gasta insumos se tiver caixa
        if (state.finance.cash >= materialCost) {
          dispatch(
            addExpense({
              amount: materialCost,
              category: 'fornecedores',
              description: `Matéria-prima: ${productionUnits}x ${product.name}`,
              day,
              month,
            })
          );
          dispatch(produceStock({ productId: product.id, quantity: productionUnits }));
        }
      }
    });
  }

  // 2. Simulação de Vendas no Mercado (Horário Comercial)
  if (hour >= 9 && hour <= 18) {
    const salesWorkers = employee.employees.filter(
      (e) => e.department === 'Vendas' && e.status === 'working'
    );
    const salesMultiplier = 1 + (salesWorkers.reduce((acc, w) => acc + (w.productivity / 100), 0) * 0.5);

    company.products.forEach((product) => {
      if (product.stock > 0) {
        const baseDemand = Math.floor(Math.random() * (product.demandRate / 4)) + 1;
        const demand = Math.min(product.stock, Math.round(baseDemand * salesMultiplier));

        if (demand > 0) {
          const totalRevenue = demand * product.salePrice;
          dispatch(recordSale({ productId: product.id, quantity: demand }));
          dispatch(
            addRevenue({
              amount: totalRevenue,
              category: 'vendas',
              description: `Venda de ${demand}x ${product.name}`,
              day,
              month,
            })
          );
          dispatch(addXP(Math.round(totalRevenue / 10)));
        }
      }
    });
  }

  // 3. Fim do expediente (18:00): Fechamento do dia e encargos mensais
  if (hour === 18) {
    dispatch(resetDailyCounters());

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

      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Vencimentos Mensais Debitados',
          message: `Aluguel (${formatCurrency(state.finance.monthlyRent)}), condomínio (${formatCurrency(company.condoFee || 0)}) e empréstimo (${formatCurrency(state.finance.bankLoan.monthlyInstallment)}) foram debitados.`,
          type: 'warning',
        })
      );
    }

    // Dia 5 do mês: Pagamento de Salários (CLT)
    if (day === 5 && employee.employees.length > 0) {
      const totalSalaries = employee.employees.reduce((acc, e) => acc + e.salary, 0);
      dispatch(
        addExpense({
          amount: totalSalaries,
          category: 'salarios',
          description: `Pagamento de Salários CLT (${employee.employees.length} funcionários)`,
          day,
          month,
        })
      );
      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Folha de Pagamento Paga',
          message: `Total de ${formatCurrency(totalSalaries)} pago aos colaboradores no 5º dia útil.`,
          type: 'info',
        })
      );
    }
  }
};
