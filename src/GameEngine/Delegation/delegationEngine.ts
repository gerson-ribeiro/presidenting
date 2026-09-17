import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { produceStock } from '@/Core/Redux/slices/companySlice';
import { addExpense } from '@/Core/Redux/slices/financeSlice';
import { updateEmployeeStatus, updateEmployeeMorale } from '@/Core/Redux/slices/employeeSlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';

const LEADER_ROLES = ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'];

export const processHourlyDelegation = (dispatch: AppDispatch, state: RootState) => {
  const { company, employee, finance, game } = state;
  const { day, hour, month } = game.time;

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
