import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';

test.describe('Testes Visuais: Modais do Sistema', () => {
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

  test('deve renderizar o BuyWorkstationModal (Compra de PC e Estação)', async ({ page }) => {
    await page.click('button:has-text("Comprar Mesa")');
    await page.waitForSelector('text=COMPRA DE ESTAÇÃO DE TRABALHO & COMPUTADOR');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('04-modal-buy-workstation.png');
  });

  test('deve renderizar o OfficeRenovationModal (Reformas Prediais & Mudança)', async ({ page }) => {
    await page.click('button:has-text("Reformas & Sede")');
    await page.waitForSelector('text=GESTÃO PREDIAL, REFORMAS & SEDE');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('04-modal-office-renovation.png');
  });

  test('deve renderizar o EmployeeInteractionModal (Gestão de Colaborador CLT)', async ({ page }) => {
    // Clica na Mesa 1 / Roberto Silva para abrir o modal de colaborador
    await page.click('text=Roberto Silva');
    await page.waitForSelector('text=Gestão de Colaborador: Roberto Silva');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('04-modal-employee-interaction.png');
  });

  test('deve renderizar o DayRecapModal com abas de Balanço, Equipe e Sondagens', async ({ page }) => {
    await page.click('button:has-text("▶ Iniciar Expediente")');
    await page.waitForSelector('button:has-text("⏹ Encerrar Expediente")');
    await page.click('button:has-text("⏹ Encerrar Expediente")');
    await page.waitForSelector('text=FECHAMENTO DO EXPEDIENTE');
    await page.waitForSelector('text=Atribuição por Colaborador');
    await page.waitForSelector('text=Sondagens Comerciais');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('04-modal-day-recap.png');
  });
});
