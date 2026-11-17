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

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const sanitizeJsonValue = (val: unknown): unknown => {
  if (Array.isArray(val)) {
    return val.map(sanitizeJsonValue);
  }
  if (val && typeof val === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (!FORBIDDEN_KEYS.has(k)) {
        clean[k] = sanitizeJsonValue(v);
      }
    }
    return clean;
  }
  return val;
};

export const migrateSaveState = (raw: GameSaveState): GameSaveState => {
  const sanitized = sanitizeJsonValue(raw) as GameSaveState;
  const companyObj =
    sanitized.company && typeof sanitized.company === 'object' && !Array.isArray(sanitized.company)
      ? (sanitized.company as Record<string, unknown>)
      : {};

  const isFullCompanyState = 'products' in companyObj || 'officeBuilding' in companyObj;
  if (!isFullCompanyState) {
    return sanitized;
  }

  return {
    ...sanitized,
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
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return null;
      }
      return migrateSaveState(parsed as GameSaveState);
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
