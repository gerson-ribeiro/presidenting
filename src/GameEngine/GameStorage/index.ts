const STORAGE_KEY = 'presidenting_savegame_v1';

export interface GameSaveState {
  version: number;
  savedAt: string;
  game: unknown;
  company: unknown;
  finance: unknown;
  employees: unknown;
  market?: unknown;
}

export const GameStorage = {
  save(state: {
    game: unknown;
    company: unknown;
    finance: unknown;
    employees: unknown;
    market?: unknown;
  }): boolean {
    try {
      const payload: GameSaveState = {
        version: 1,
        savedAt: new Date().toISOString(),
        ...state,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch (e) {
      console.error('Falha ao salvar o jogo no GameStorage:', e);
      return false;
    }
  },

  load(): GameSaveState | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as GameSaveState;
    } catch (e) {
      console.error('Falha ao carregar o jogo do GameStorage:', e);
      return null;
    }
  },

  hasSave(): boolean {
    return !!localStorage.getItem(STORAGE_KEY);
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
};
