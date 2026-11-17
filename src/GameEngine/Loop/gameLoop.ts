import { useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/Core/Hooks/useRedux';
import { tickHour, setSpeed, setUrgentAlert, addNotification, dailyPayrollTick } from '@/Core/Redux/slices/gameSlice';
import { clearEmployeesAtEndOfDay } from '@/Core/Redux/slices/employeeSlice';
import { processHourlyEconomy } from '@/GameEngine/Economy/financialEngine';
import { processHourlyNPCs } from '@/GameEngine/NPC/npcEngine';
import { processHourlyDelegation } from '@/GameEngine/Delegation/delegationEngine';
import { checkProceduralDialogues } from '@/GameEngine/Dialogue/proceduralDialogue';
import { checkOfficeChaoticEvents } from '@/GameEngine/OfficeEvents/officeEventsEngine';
import { processHourlySocial, checkSocialEvents } from '@/GameEngine/Social/socialEngine';
import { store } from '@/Core/Redux/store';
import type { UrgentAlert } from '@/Shared/Types';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';

export const useGameLoop = () => {
  const dispatch = useAppDispatch();
  const speed = useAppSelector((state) => state.game.speed);
  const hour = useAppSelector((state) => state.game.time.hour);
  const workshift = useAppSelector((state) => state.game.workshift);
  const activeUrgentAlert = useAppSelector((state) => state.game.activeUrgentAlert);
  const activeOfficeEvent = useAppSelector((state) => state.game.activeOfficeEvent);
  const intervalRef = useRef<number | null>(null);

  const checkUrgentAlerts = useCallback(() => {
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
      soundEngine.play('panic_siren');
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
      soundEngine.play('panic_siren');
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
      soundEngine.play('panic_siren');
      return;
    }

    // 4. Risco Iminente de Multa de Condomínio por Higiene (< 20%)
    if (company.condoFee > 0 && company.cleanlinessLevel < 20 && company.cleaningServiceType === 'none') {
      const hasCleaner = employee.employees.some((e) => e.role === 'auxiliar');
      if (!hasCleaner) {
        const alert: UrgentAlert = {
          id: `alert-condo-${Date.now()}`,
          type: 'critical_break',
          title: 'INFRAÇÃO CONDOMINIAL: HIGIENE CRÍTICA',
          description: `O escritório atingiu nível crítico de limpeza (${company.cleanlinessLevel}%). A administração predial impôs risco iminente de multa de R$ 800!`,
          actions: [
            { id: 'hire_cleaning', label: 'Contratar Limpeza Terceirizada (R$ 450/mês)', tone: 'emergency', actionType: 'hire_cleaning_urgent' },
            { id: 'ack', label: 'Adiar e Assumir Risco de Multa', tone: 'neutral', actionType: 'dismiss' },
          ],
        };
        dispatch(setUrgentAlert(alert));
        dispatch(setSpeed(0));
        soundEngine.play('panic_siren');
        return;
      }
    }
  }, [dispatch]);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (speed === 0 || activeUrgentAlert || activeOfficeEvent) return;

    const delay = speed === 1 ? 2500 : speed === 2 ? 1200 : 500;

    intervalRef.current = window.setInterval(() => {
      const currentState = store.getState();
      if (currentState.game.time.hour >= currentState.game.workshift.endHour) {
        dispatch(setSpeed(0));
        return;
      }

      processHourlyEconomy(dispatch, currentState);
      processHourlyDelegation(dispatch, store.getState());
      processHourlyNPCs(dispatch, store.getState());
      processHourlySocial(dispatch, store.getState());
      checkUrgentAlerts();
      checkProceduralDialogues(dispatch, store.getState());
      checkOfficeChaoticEvents(dispatch, store.getState());
      checkSocialEvents(dispatch, store.getState());
      dispatch(tickHour());
    }, delay);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [speed, activeUrgentAlert, activeOfficeEvent, dispatch, checkUrgentAlerts]);

  // Trava o relógio pontualmente às 18h e desocupa postos de trabalho (colaboradores vão embora)
  useEffect(() => {
    if (hour >= workshift.endHour) {
      const state = store.getState();
      if (state.game.dayPhase === 'working') {
        dispatch(setSpeed(0));
        dispatch(dailyPayrollTick());
        dispatch(clearEmployeesAtEndOfDay());
        soundEngine.play('sirene_18h');
        dispatch(
          addNotification({
            time: { day: state.game.time.day, hour: state.game.workshift.endHour },
            title: 'Fim do Horário de Trabalho (18:00)',
            message: 'O expediente encerrou e a equipe foi para casa. Clique em "⏹ Encerrar Expediente" no painel para consolidar o caixa e ver o resumo do dia.',
            type: 'info',
          })
        );
      }
    }
  }, [hour, workshift.endHour, dispatch]);
};
