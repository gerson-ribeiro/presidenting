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

export const migrateSaveState = (raw: GameSaveState): GameSaveState => {
  const companyObj =
    raw.company && typeof raw.company === 'object'
      ? (raw.company as Record<string, unknown>)
      : {};

  const isFullCompanyState = 'products' in companyObj || 'officeBuilding' in companyObj;
  if (!isFullCompanyState) {
    return raw;
  }

  return {
    ...raw,
    company: {
      ...companyObj,
      branches: Array.isArray(companyObj.branches) ? companyObj.branches : [],
    },
  };
};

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
      const parsed = JSON.parse(raw) as GameSaveState;
      return migrateSaveState(parsed);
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
