import { describe, it, expect, beforeEach } from 'vitest';
import { GameStorage } from '@/GameEngine/GameStorage';

describe('Fluxo 10: Persistência de Savegame (GameStorage)', () => {
  beforeEach(() => {
    GameStorage.clear();
  });

  it('deve retornar false para hasSave() quando não há dados salvos', () => {
    expect(GameStorage.hasSave()).toBe(false);
    expect(GameStorage.load()).toBeNull();
  });

  it('deve serializar e desserializar o estado completo do jogo sem perda de dados', () => {
    const payload = {
      game: { dayPhase: 'planning', speed: 0, time: { day: 3, hour: 8 } },
      company: { name: 'Empresa Teste S/A', level: 1 },
      finance: { cash: 45000, bankLoan: { totalDebtRemaining: 88200 } },
      employees: { employees: [{ id: 'emp-1', name: 'Roberto' }] },
    };

    const saved = GameStorage.save(payload);
    expect(saved).toBe(true);
    expect(GameStorage.hasSave()).toBe(true);

    const loaded = GameStorage.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.version).toBe(1);
    expect(loaded?.savedAt).toBeDefined();
    expect(loaded?.game).toEqual(payload.game);
    expect(loaded?.company).toEqual(payload.company);
    expect(loaded?.finance).toEqual(payload.finance);
    expect(loaded?.employees).toEqual(payload.employees);
  });

  it('deve limpar os dados salvos com clear()', () => {
    GameStorage.save({ game: {}, company: {}, finance: {}, employees: {} });
    expect(GameStorage.hasSave()).toBe(true);

    GameStorage.clear();
    expect(GameStorage.hasSave()).toBe(false);
    expect(GameStorage.load()).toBeNull();
  });

  it('deve tratar com segurança JSON corrompido sem propagar exceção', () => {
    window.localStorage.setItem('presidenting_savegame_v1', 'corrupted-invalid-json{[');
    expect(GameStorage.hasSave()).toBe(true);

    const loaded = GameStorage.load();
    expect(loaded).toBeNull();
  });
});
