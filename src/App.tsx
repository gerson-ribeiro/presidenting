import React from 'react';
import { Provider } from 'react-redux';
import { store } from '@/Core/Redux/store';
import { useAppSelector } from '@/Core/Hooks/useRedux';
import { HelpModeProvider } from '@/Core/Hooks/useHelpMode';
import { HelpInspector } from '@/UI/Components/molecules/HelpInspector';
import { LandscapePrompt } from '@/UI/Components/molecules/LandscapePrompt';
import { useFullscreen } from '@/Core/Hooks/useFullscreen';
import { MainMenuTemplate } from '@/UI/Screens/MainMenu/templates';
import { NewGameWizardTemplate } from '@/UI/Screens/NewGameWizard/templates';
import { CompanyScreenTemplate } from '@/UI/Screens/Company/templates';

const GameRouter: React.FC = () => {
  // Inicializa listener global de fullscreen e trava em paisagem no primeiro toque
  useFullscreen();
  const screenMode = useAppSelector((state) => state.game.screenMode);

  switch (screenMode) {
    case 'main_menu':
      return <MainMenuTemplate />;
    case 'new_game_wizard':
      return <NewGameWizardTemplate />;
    case 'game_dashboard':
    default:
      return <CompanyScreenTemplate />;
  }
};

export const App: React.FC = () => {
  return (
    <Provider store={store}>
      <HelpModeProvider>
        <GameRouter />
        <HelpInspector />
        <LandscapePrompt />
      </HelpModeProvider>
    </Provider>
  );
};

export default App;
