import { test, expect } from '@playwright/test';
import { MOCK_OPERATIONAL_SAVEGAME } from '../fixtures/mockGameStates';
import { OFFICE_CHAOTIC_EVENTS_CATALOG } from '../../src/Shared/Constants/officeEventsCatalog';

test.describe('Testes Visuais: Eventos Caóticos do Escritório & Legibilidade Geral', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate((save) => {
      localStorage.setItem('presidenting_savegame_v1', JSON.stringify(save));
    }, MOCK_OPERATIONAL_SAVEGAME);
    await page.reload();
    await page.click('button:has-text("Continuar Jogo Salvo")');
    await page.waitForSelector('text=Presidenting Corp');
    await page.evaluate(() => document.fonts.ready);
  });

  test('deve renderizar a TopNavigation com todas as 9 abas legíveis e sem truncamento', async ({ page }) => {
    await page.waitForSelector('button:has-text("Escritório")');
    await page.waitForSelector('button:has-text("Jurídico CLT")');
    await page.waitForSelector('button:has-text("Mercado & Ações")');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('header')).toHaveScreenshot('06-top-navigation-readability.png');
  });

  test('deve renderizar o Salão Operacional com nomes e mesas legíveis sem truncar Me... ou nomes', async ({ page }) => {
    await page.waitForSelector('text=SALÃO OPERACIONAL DE MESAS');
    await page.waitForSelector('text=Mesa 1');
    await page.waitForSelector('text=Roberto Silva');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('div:has-text("SALÃO OPERACIONAL DE MESAS")').first()).toBeVisible();
    await expect(page).toHaveScreenshot('06-office-desks-legibility.png', {
      fullPage: true,
    });
  });

  test('deve renderizar a aba de Marketing com cards de campanhas e seletores legíveis', async ({ page }) => {
    await page.click('button:has-text("Marketing")');
    await page.waitForSelector('text=MODO DE GESTÃO DE MARKETING');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('06-marketing-hub-legibility.png', {
      fullPage: true,
    });
  });

  test('deve renderizar o Gabinete do Presidente com Árvore de Habilidades e Pró-Labore', async ({ page }) => {
    await page.click('button:has-text("Gabinete & Metas")');
    await page.waitForSelector('text=Gabinete da Presidência');
    await page.waitForSelector('text=XP EXECUTIVO');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('06-president-cabinet-legibility.png', {
      fullPage: true,
    });
  });

  test('deve renderizar o Diário de Missões & Desafios Diários (QuestLog)', async ({ page }) => {
    await page.click('button:has-text("Gabinete & Metas")');
    await page.click('button:has-text("Metas & Missões")');
    await page.waitForSelector('text=CENTRO DE MISSÕES & DESAFIOS CORPORATIVOS');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('06-quest-log-legibility.png', {
      fullPage: true,
    });
  });

  test('deve renderizar o OfficeEventModal com tipografia retrô, severidade e escolhas com contraste impecável', async ({ page }) => {
    // Injeta evento caótico ativo no Redux e abre o modal
    const sampleEvent = OFFICE_CHAOTIC_EVENTS_CATALOG[0]; // Chuva Torrencial & Goteira
    await page.evaluate((evt) => {
      const raw = localStorage.getItem('presidenting_savegame_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.game.activeOfficeEvent = evt;
        parsed.game.speed = 0;
        localStorage.setItem('presidenting_savegame_v1', JSON.stringify(parsed));
      }
    }, sampleEvent);

    await page.reload();
    await page.click('button:has-text("Continuar Jogo Salvo")');
    await page.waitForSelector('text=DILEMA DO ESCRITÓRIO: EVENTO CAÓTICO');
    await page.waitForSelector(`text=${sampleEvent.title}`);
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot('06-modal-office-event-chaotic.png');
  });
});
