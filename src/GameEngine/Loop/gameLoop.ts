import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/Core/Hooks/useRedux';
import { tickHour, setSpeed, setUrgentAlert, addNotification } from '@/Core/Redux/slices/gameSlice';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { processHourlyNPCs } from '@/GameEngine/NPC/npcEngine';
import { processHourlyDelegation } from '@/GameEngine/Delegation/delegationEngine';
import { checkProceduralDialogues } from '@/GameEngine/Dialogue/proceduralDialogue';
import { GameStorage } from '@/GameEngine/GameStorage';
import { store } from '@/Core/Redux/store';
import type { UrgentAlert } from '@/Shared/Types';

export const useGameLoop = () => {
  const dispatch = useAppDispatch();
  const speed = useAppSelector((state) => state.game.speed);
  const hour = useAppSelector((state) => state.game.time.hour);
  const workshift = useAppSelector((state) => state.game.workshift);
  const activeUrgentAlert = useAppSelector((state) => state.game.activeUrgentAlert);
  const intervalRef = useRef<number | null>(null);

  const checkUrgentAlerts = () => {
    const currentState = store.getState();
    const { finance, company, employee, game } = currentState;

    if (game.activeUrgentAlert) return;

    // 1. Alerta de Insolvência (< R$ 0,00)
    if (finance.cash < 0) {
      const alert: UrgentAlert = {
        id: `alert-insolvency-${Date.now()}`,
        type: 'insolvency',
        title: 'ALERTA CRÍTICO: INSOLVÊNCIA DE CAIXA',
        description: `O saldo bancário da empresa entrou no vermelho (${finance.cash.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}). Novas admissões estão bloqueadas e há risco iminente de colapso operacional.`,
        actions: [
          { id: 'ack', label: 'Estou Ciente (Buscar Vendas Urgentes)', tone: 'emergency', actionType: 'dismiss' },
        ],
      };
      dispatch(setUrgentAlert(alert));
      dispatch(setSpeed(0));
      return;
    }

    // 2. Quebra Crítica de Mobília (>= 2 mesas quebradas)
    const brokenDesks = company.workstations.filter((w) => w.isBroken);
    if (brokenDesks.length >= 2) {
      const alert: UrgentAlert = {
        id: `alert-broken-${Date.now()}`,
        type: 'critical_break',
        title: 'COLAPSO DE INFRAESTRUTURA FÍSICA',
        description: `${brokenDesks.length} estações de trabalho estão danificadas e inoperantes no escritório, impossibilitando a produção da equipe!`,
        actions: [
          { id: 'repair', label: 'Autorizar Reparo Geral Imediato', tone: 'emergency', actionType: 'repair_all' },
          { id: 'ack', label: 'Adiar Manutenção', tone: 'neutral', actionType: 'dismiss' },
        ],
      };
      dispatch(setUrgentAlert(alert));
      dispatch(setSpeed(0));
      return;
    }

    // 3. Colaborador de Liderança em Risco de Demissão Espontânea
    const criticalLeader = employee.employees.find(
      (e) => ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'].includes(e.role) && e.morale < 20
    );
    if (criticalLeader) {
      const alert: UrgentAlert = {
        id: `alert-quitting-${Date.now()}`,
        type: 'key_quitting',
        title: 'RISCO DE DEMISSÃO DE LIDERANÇA',
        description: `${criticalLeader.name} (${criticalLeader.role}) está com moral crítico (${criticalLeader.morale}/100) e ameaça rescindir o contrato com a empresa!`,
        actions: [
          { id: 'counter', label: 'Apresentar Contraproposta Salarial', tone: 'emergency', actionType: 'counter_offer' },
          { id: 'ack', label: 'Ignorar Risco', tone: 'neutral', actionType: 'dismiss' },
        ],
      };
      dispatch(setUrgentAlert(alert));
      dispatch(setSpeed(0));
      return;
    }
  };

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (speed === 0 || activeUrgentAlert) return;

    const delay = speed === 1 ? 2500 : speed === 2 ? 1200 : 500;

    intervalRef.current = window.setInterval(() => {
      const currentState = store.getState();

      processHourlyEconomy(dispatch, currentState);
      processHourlyDelegation(dispatch, currentState);
      processHourlyNPCs(dispatch, currentState);
      checkUrgentAlerts();
      checkProceduralDialogues(dispatch, currentState);
      dispatch(tickHour());
    }, delay);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [speed, activeUrgentAlert, dispatch]);

  // Salto Noturno e Autosave ao término do expediente
  useEffect(() => {
    if (hour === workshift.endHour) {
      const state = store.getState();
      GameStorage.save({
        game: state.game,
        company: state.company,
        finance: state.finance,
        employees: state.employee,
      });
      dispatch(
        addNotification({
          time: { day: state.game.time.day, hour },
          title: 'Expediente Encerrado (Salto Noturno)',
          message: `O expediente do dia ${state.game.time.day} foi concluído às ${hour}:00. Estado salvo em disco.`,
          type: 'info',
        })
      );
    }
  }, [hour, workshift.endHour, dispatch]);
};
