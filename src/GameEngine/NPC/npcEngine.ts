import type { AppDispatch, RootState } from '@/Core/Redux/store';
import { updateEmployeeStatus, updateEmployeeMorale, fireEmployee } from '@/Core/Redux/slices/employeeSlice';
import { breakWorkstation, updateCleanliness, recordCondoViolation } from '@/Core/Redux/slices/companySlice';
import { addExpense } from '@/Core/Redux/slices/financeSlice';
import { addNotification } from '@/Core/Redux/slices/gameSlice';
import { CONDO_FINE_AMOUNT } from '@/Shared/Constants/officeCatalog';
import type { Employee, EmployeeStatus } from '@/Shared/Types';

const thoughtsByStatus: Record<EmployeeStatus, string[]> = {
  not_arrived: [
    'A caminho do trabalho...',
    'Pegando transporte público até o escritório.',
    'Aguardando o início do expediente corporativo.',
  ],
  arriving: [
    'Cheguei no prédio! Batendo o ponto na portaria.',
    'Subindo pelo elevador para a sala da empresa.',
    'Entrando no salão operacional e organizando a mesa.',
  ],
  working: [
    'Preenchendo planilhas e batendo metas.',
    'Concentrado para não errar a entrega de hoje.',
    'Pensando em como otimizar o fluxo de trabalho.',
    'Aguardando o próximo alinhamento com a diretoria.',
  ],
  coffee: [
    'Tomando um café expresso para recarregar as energias.',
    'Conversando na copa sobre os rumos da empresa.',
    'O café daqui é razoável, mas podia ser gourmet.',
  ],
  toilet: [
    'Fugindo um pouco das cobranças no banheiro.',
    'Retocando o visual e checando o celular.',
    'Pausa rápida para esticar as pernas.',
  ],
  gossiping: [
    'Comentando sobre as decisões do Presidente...',
    'Falando sobre quem deve ser demitido ou promovido.',
    'Espalhando boatos sobre as finanças da diretoria!',
  ],
  slacking: [
    'Navegando nas redes sociais disfarçadamente.',
    'Olhando vagas abertas no LinkedIn em outra aba...',
    'Esperando ansiosamente dar 18:00 para bater o ponto.',
  ],
  in_meeting: [
    'Alinhando expectativas da equipe em reunião.',
    'Apresentando métricas de desempenho.',
  ],
  requesting_leave: [
    'Preciso de uma folga urgente para descansar a mente!',
  ],
  requesting_raise: [
    'Minha produtividade está alta, mereço um aumento salarial condizente.',
  ],
  incident: [
    'Ops! A cadeira/computador quebrou durante o uso!',
  ],
};

const getRandomThought = (status: EmployeeStatus): string => {
  const list = thoughtsByStatus[status];
  return list[Math.floor(Math.random() * list.length)];
};

export const processHourlyNPCs = (dispatch: AppDispatch, state: RootState) => {
  const { employee, company, game } = state;
  const { hour, day, month } = game.time;

  if (game.dayPhase === 'planning') {
    return;
  }

  employee.employees.forEach((emp: Employee) => {
    // Se não tem mesa e precisa, fica desmotivado
    if (emp.needsWorkstation && !emp.workstationId) {
      dispatch(updateEmployeeMorale({ employeeId: emp.id, delta: -5 }));
      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: 'slacking',
          thought: 'Não tenho nem mesa para sentar nesta empresa...',
        })
      );
      return;
    }

    // Se a mesa estiver quebrada
    const workstation = company.workstations.find((w) => w.id === emp.workstationId);
    if (workstation?.isBroken) {
      dispatch(updateEmployeeMorale({ employeeId: emp.id, delta: -3 }));
      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: 'slacking',
          thought: 'Minha estação de trabalho está danificada, impossível produzir assim.',
        })
      );
      return;
    }

    // Rolar probabilidade de transição de estado da IA
    const roll = Math.random() * 100;

    // 1. Incidente / Quebra de mobília (baseado na iniciativa e drama)
    if (roll < 1.5 && workstation && !workstation.isBroken) {
      dispatch(breakWorkstation(workstation.id));
      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: 'incident',
          thought: 'Houve um acidente e o equipamento quebrou!',
        })
      );
      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Incidente no Escritório!',
          message: `${emp.name} danificou a ${workstation.name}. É necessário repará-la.`,
          type: 'danger',
        })
      );
      return;
    }

    // 2. Fofoca ou Intriga (influenciado pelo atributo 'drama')
    if (roll < 10 + (emp.skills.drama / 5)) {
      const otherEmps = employee.employees.filter((e) => e.id !== emp.id);
      const target = otherEmps.length > 0 ? otherEmps[Math.floor(Math.random() * otherEmps.length)].name : 'o Presidente';
      const gossipThought = `Comentando em tom baixo sobre as atitudes de ${target}...`;

      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: 'gossiping',
          thought: gossipThought,
        })
      );
      return;
    }

    // 3. Pausa para Café ou Banheiro
    if (roll < 25) {
      const nextStatus: EmployeeStatus = Math.random() > 0.5 ? 'coffee' : 'toilet';
      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: nextStatus,
          thought: getRandomThought(nextStatus),
        })
      );
      return;
    }

    // 4. Procrastinação se o moral estiver baixo
    if (emp.morale < 40 && roll < 50) {
      dispatch(
        updateEmployeeStatus({
          employeeId: emp.id,
          status: 'slacking',
          thought: getRandomThought('slacking'),
        })
      );
      return;
    }

    // 5. Pedido de demissão espontâneo se moral estiver crítico (< 15)
    if (emp.morale < 15 && Math.random() < 0.2) {
      dispatch(
        fireEmployee({
          employeeId: emp.id,
          dismissalType: 'sem_justa_causa',
          reason: 'Colaborador pediu demissão devido a estresse e desmotivação extrema.',
        })
      );
      dispatch(
        addNotification({
          time: { day, hour },
          title: 'Pedido de Demissão!',
          message: `${emp.name} não aguentou a baixa moral da empresa e pediu as contas.`,
          type: 'warning',
        })
      );
      return;
    }

    // Estado padrão: Focado no trabalho
    dispatch(
      updateEmployeeStatus({
        employeeId: emp.id,
        status: 'working',
        thought: getRandomThought('working'),
      })
    );
  });

  // Rotina de Conservação & Higiene Predial (Condomínio Comercial)
  if (hour === 18 && company.condoFee > 0) {
    const hasCleaner =
      company.cleaningServiceType === 'outsourced' ||
      employee.employees.some((e) => e.role === 'auxiliar');

    if (hasCleaner) {
      if (company.cleanlinessLevel < 100) {
        dispatch(updateCleanliness(20));
      }
    } else {
      const newCleanliness = Math.max(0, company.cleanlinessLevel - 15);
      dispatch(updateCleanliness(-15));

      if (newCleanliness < 20) {
        dispatch(
          addExpense({
            amount: CONDO_FINE_AMOUNT,
            category: 'outros',
            description: `Multa do Condomínio por Infração de Higiene Predial (${company.officeBuilding?.name || 'Sede'})`,
            day,
            month,
          })
        );
        dispatch(recordCondoViolation());
        dispatch(
          addNotification({
            time: { day, hour },
            title: '🚨 MULTA DO CONDOMÍNIO APLICADA: R$ 800',
            message: `A administração predial multou a empresa em R$ ${CONDO_FINE_AMOUNT} por falta de limpeza no escritório! Contrate uma diarista ou admita um auxiliar CLT imediatamente.`,
            type: 'danger',
          })
        );
      } else if (newCleanliness < 40) {
        dispatch(
          addNotification({
            time: { day, hour },
            title: '⚠️ ADVERTÊNCIA DO CONDOMÍNIO',
            message: 'A administração predial advertiu acúmulo de sujeira no escritório. Contrate serviços de limpeza antes que seja aplicada multa de R$ 800!',
            type: 'warning',
          })
        );
      }
    }
  }
};
