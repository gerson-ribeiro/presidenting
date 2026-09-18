import '@testing-library/jest-dom/vitest';
import { vi, beforeEach } from 'vitest';

// Mock do window.alert e window.confirm
window.alert = vi.fn();
window.confirm = vi.fn(() => true);

// Mock do canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Mock do loop de jogo para evitar timers em background nos testes
vi.mock('@/GameEngine/Loop/gameLoop', () => ({
  useGameLoop: vi.fn(),
}));

// Mock do localStorage com storage isolado em memória
const storageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: storageMock,
});

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});
