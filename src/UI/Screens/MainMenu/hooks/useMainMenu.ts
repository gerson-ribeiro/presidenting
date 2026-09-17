import { useState, useEffect } from 'react';
import { useAppDispatch } from '@/Core/Hooks/useRedux';
import { setScreenMode, loadGameState } from '@/Core/Redux/slices/gameSlice';
import { loadCompanyState } from '@/Core/Redux/slices/companySlice';
import { loadFinanceState } from '@/Core/Redux/slices/financeSlice';
import { loadEmployeeState } from '@/Core/Redux/slices/employeeSlice';
import { GameStorage } from '@/GameEngine/GameStorage';
import type { GameState } from '@/Core/Redux/slices/gameSlice';
import type { CompanyState } from '@/Core/Redux/slices/companySlice';
import type { FinanceState } from '@/Core/Redux/slices/financeSlice';
import type { EmployeeState } from '@/Core/Redux/slices/employeeSlice';

export const useMainMenu = () => {
  const dispatch = useAppDispatch();
  const [hasSaveGame, setHasSaveGame] = useState<boolean>(false);
  const [isManualOpen, setIsManualOpen] = useState<boolean>(false);

  useEffect(() => {
    setHasSaveGame(GameStorage.hasSave());
  }, []);

  const handleNewGame = () => {
    dispatch(setScreenMode('new_game_wizard'));
  };

  const handleContinueGame = () => {
    const saved = GameStorage.load();
    if (saved) {
      if (saved.game) {
        const gameState = saved.game as GameState;
        dispatch(loadGameState({ ...gameState, screenMode: 'game_dashboard', dayPhase: 'planning', speed: 0 }));
      }
      if (saved.company) {
        dispatch(loadCompanyState(saved.company as CompanyState));
      }
      if (saved.finance) {
        dispatch(loadFinanceState(saved.finance as FinanceState));
      }
      if (saved.employees) {
        dispatch(loadEmployeeState(saved.employees as EmployeeState));
      }
    }
  };

  const handleToggleManual = () => {
    setIsManualOpen((prev) => !prev);
  };

  const handleClearSave = () => {
    if (window.confirm('Tem certeza que deseja apagar o progresso salvo? Esta ação é irreversível.')) {
      GameStorage.clear();
      setHasSaveGame(false);
    }
  };

  return {
    hasSaveGame,
    isManualOpen,
    handleNewGame,
    handleContinueGame,
    handleToggleManual,
    handleClearSave,
  };
};
