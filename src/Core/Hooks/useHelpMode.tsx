import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface HelpInfo {
  title: string;
  description: string;
  category?: string;
  position?: { x: number; y: number };
}

interface HelpModeContextType {
  isHelpMode: boolean;
  toggleHelpMode: () => void;
  setHelpMode: (enabled: boolean) => void;
  activeHelp: HelpInfo | null;
  showHelp: (info: HelpInfo) => void;
  closeHelp: () => void;
}

const HelpModeContext = createContext<HelpModeContextType | undefined>(undefined);

export const HelpModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHelpMode, setIsHelpMode] = useState<boolean>(false);
  const [activeHelp, setActiveHelp] = useState<HelpInfo | null>(null);

  const toggleHelpMode = useCallback(() => {
    setIsHelpMode((prev) => !prev);
    setActiveHelp(null);
  }, []);

  const setHelpMode = useCallback((enabled: boolean) => {
    setIsHelpMode(enabled);
    if (!enabled) setActiveHelp(null);
  }, []);

  const showHelp = useCallback((info: HelpInfo) => {
    setActiveHelp(info);
  }, []);

  const closeHelp = useCallback(() => {
    setActiveHelp(null);
  }, []);

  // Adiciona classe ao body para cursor de interrogação quando o modo ajuda estiver ativo
  useEffect(() => {
    if (isHelpMode) {
      document.body.classList.add('help-mode-active');
    } else {
      document.body.classList.remove('help-mode-active');
    }
    return () => {
      document.body.classList.remove('help-mode-active');
    };
  }, [isHelpMode]);

  return (
    <HelpModeContext.Provider
      value={{
        isHelpMode,
        toggleHelpMode,
        setHelpMode,
        activeHelp,
        showHelp,
        closeHelp,
      }}
    >
      {children}
    </HelpModeContext.Provider>
  );
};

export const useHelpMode = (): HelpModeContextType => {
  const context = useContext(HelpModeContext);
  if (!context) {
    // Fallback gracioso se usado fora do provider
    return {
      isHelpMode: false,
      toggleHelpMode: () => {},
      setHelpMode: () => {},
      activeHelp: null,
      showHelp: () => {},
      closeHelp: () => {},
    };
  }
  return context;
};
