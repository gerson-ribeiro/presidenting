import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';

test.describe('Testes Visuais: Escritório Operacional (Dashboard)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, MOCK_OPERATIONAL_SAVEGAME);
    await page.reload();
    await page.click('button:has-text("CONTINUAR JOGO")');
    await page.waitForSelector('text=Presidenting Corp');
    await page.evaluate(() => document.fonts.ready);
  });

  test('deve renderizar a visão geral do Escritório (OfficeSimulationView)', async ({ page }) => {
    await page.waitForSelector('text=DIRETORIA EXECUTIVA');
    await page.waitForSelector('text=SALÃO OPERACIONAL DE MESAS');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('03-office-main-simulation.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a aba de Finanças Corporativas', async ({ page }) => {
    await page.click('button:has-text("Finanças")');
    await page.waitForSelector('text=Extrato Financeiro da Companhia');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('03-office-tab-finance.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a aba de Gestão de Equipe CLT', async ({ page }) => {
    await page.click('button:has-text("Equipe & RH")');
    await page.waitForSelector('text=Equipe Ativa');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('03-office-tab-staff.png', {
      fullPage: true,
    });
  });
});
