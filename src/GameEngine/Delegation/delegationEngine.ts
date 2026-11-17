import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { produceStock, buyRawMaterials, repairWorkstation } from '@/Core/Redux/slices/companySlice';
import { addExpense, payLoanInstallment } from '@/Core/Redux/slices/financeSlice';
import { updateEmployeeStatus, updateEmployeeMorale } from '@/Core/Redux/slices/employeeSlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';
import { SUPPLIER_CATALOG } from '@/Shared/Constants/supplierCatalog';

const LEADER_ROLES = ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'];

export const processHourlyDelegation = (dispatch: AppDispatch, state: RootState) => {
  const { company, employee, finance, game } = state;
  const { day, hour, month } = game.time;

  // 1. Execução de Papéis Delegados Individuais aos NPCs
  employee.employees.forEach((emp) => {
    if (!emp.delegatedRole || emp.delegatedRole === 'none') return;

    // A. Gestor de Compras & Suprimentos
    if (emp.delegatedRole === 'purchasing_manager') {
      if (company.rawMaterials < 25) {
        const supplier =
          SUPPLIER_CATALOG.find((s) => s.id === company.selectedSupplierId) ||
          SUPPLIER_CATALOG[1];
        const cost = supplier.minBatch * supplier.unitPrice;
        if (finance.cash >= cost) {
          dispatch(buyRawMaterials({ units: supplier.minBatch }));
          dispatch(
            addExpense({
              amount: cost,
              category: 'fornecedores',
              description: `[Compras Autônomas] ${supplier.minBatch} un de matéria-prima (${supplier.name})`,
              day,
              month,
            })
          );
          dispatch(
            addNotification({
              time: { day, hour },
              title: 'Delegação: Matéria-Prima Reposta',
              message: `${emp.name} (Gestor de Compras) adquiriu ${supplier.minBatch} unidades de matéria-prima de ${supplier.name}.`,
              type: 'info',
            })
          );
        }
      }
    }

    // B. Suporte Técnico de TI Interno
    if (emp.delegatedRole === 'it_technician' || emp.department === 'TI') {
      const brokenStation = company.workstations.find((w) => w.isBroken);
      if (brokenStation) {
        dispatch(repairWorkstation(brokenStation.id));
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Delegação: TI Consertou Computador',
            message: `${emp.name} (Suporte de TI) realizou reparo imediato na ${brokenStation.name}, restaurando a operação!`,
            type: 'success',
          })
        );
      }
    }

    // C. Tesoureiro & Contas a Pagar
    if (emp.delegatedRole === 'treasury_manager' && hour === 17) {
      if (finance.bankLoan && finance.bankLoan.remainingInstallments > 0 && finance.cash > 20000) {
        dispatch(payLoanInstallment({ day, month: game.time.month }));
        dispatch(
          addNotification({
            time: { day, hour },
            title: 'Delegação: Amortização Financeira',
            message: `${emp.name} (Tesoureiro) amortizou uma parcela do empréstimo bancário para economizar juros.`,
            type: 'info',
          })
        );
      }
    }
  });

  // 2. Empresa Terceirizada de Suporte de TI (se ativa)
  if (company.itSupportService === 'outsourced') {
    const brokenStation = company.workstations.find((w) => w.isBroken);
    if (brokenStation) {
      dispatch(repairWorkstation(brokenStation.id));
      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Chamado TI Terceirizada Atendido',
          message: `A empresa terceirizada ByteFix Suporte atendeu o chamado e reparou a ${brokenStation.name} sem custo avulso.`,
          type: 'success',
        })
      );
    }
  }

  Object.entries(company.delegations).forEach(([deptKey, delegation]) => {
    const department = deptKey as keyof typeof company.delegations;
    if (!delegation.assignedLeaderId) return;

    const leader = employee.employees.find((e) => e.id === delegation.assignedLeaderId);
    if (!leader || !LEADER_ROLES.includes(leader.role)) return;

    // 1. Diretriz: auto_restock
    if (delegation.activeDirectives.includes('auto_restock')) {
      company.products.forEach((product) => {
        if (product.stock < 10) {
          const restockQty = 15;
          const totalCost = restockQty * product.productionCost;
          if (finance.cash >= totalCost) {
            dispatch(
              addExpense({
                amount: totalCost,
                category: 'fornecedores',
                description: `[Delegação] Reposição autônoma: ${restockQty}x ${product.name} (${leader.name})`,
                day,
                month,
              })
            );
            dispatch(produceStock({ productId: product.id, quantity: restockQty }));
            dispatch(
              addNotification({
                time: { day, hour },
                title: 'Delegação: Reposição de Estoque',
                message: `${leader.name} providenciou a reposição de ${restockQty}x ${product.name}.`,
                type: 'info',
              })
            );
          }
        }
      });
    }

    // 2. Diretriz: wellness_breaks
    if (delegation.activeDirectives.includes('wellness_breaks')) {
      const deptEmployees = employee.employees.filter(
        (e) => (e.department === department || department === 'Geral') && e.id !== leader.id
      );

      deptEmployees.forEach((emp) => {
        if (emp.status === 'working' && (emp.energy < 20 || emp.morale < 30)) {
          dispatch(
            updateEmployeeStatus({
              employeeId: emp.id,
              status: 'coffee',
              thought: `Encaminhado à copa pelo líder ${leader.name} para recarregar energias.`,
            })
          );
          dispatch(updateEmployeeMorale({ employeeId: emp.id, delta: 5 }));
        }
      });
    }

    // 3. Diretriz: error_supervision
    if (delegation.activeDirectives.includes('error_supervision')) {
      const deptEmployees = employee.employees.filter(
        (e) => (e.department === department || department === 'Geral') && e.id !== leader.id
      );

      deptEmployees.forEach((emp) => {
        if (emp.status === 'slacking' && Math.random() < leader.skills.competence / 100) {
          dispatch(
            updateEmployeeStatus({
              employeeId: emp.id,
              status: 'working',
              thought: `Retomando o ritmo de trabalho após alinhamento com ${leader.name}.`,
            })
          );
        }
      });
    }
  });
};
