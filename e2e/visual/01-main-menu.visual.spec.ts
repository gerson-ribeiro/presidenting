import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';

test.describe('Testes Visuais: Menu Principal', () => {
  test('deve renderizar o Menu Principal inicial (sem savegame)', async ({ page }) => {
    // Limpa qualquer save anterior
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await expect(page.getByRole('heading', { name: 'PRESIDENTING' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    // Snapshot visual do menu inicial
    await expect(page).toHaveScreenshot('01-main-menu-no-save.png', {
      fullPage: true,
    });
  });

  test('deve renderizar o Menu Principal com botão Continuar ativo (com savegame)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, MOCK_OPERATIONAL_SAVEGAME);
    await page.reload();

    await expect(page.getByRole('heading', { name: 'PRESIDENTING' })).toBeVisible();
    await page.waitForSelector('text=CONTINUAR JOGO');
    await page.evaluate(() => document.fonts.ready);

    // Snapshot visual do menu com savegame
    await expect(page).toHaveScreenshot('01-main-menu-with-save.png', {
      fullPage: true,
    });
  });
});
